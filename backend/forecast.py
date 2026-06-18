#!/usr/bin/env python3
"""
Demand forecasting script

Usage:
  python forecast.py --input data/historical_sales.csv --output forecast.json --months 6 --current-inventory 300

The script reads historical sales (CSV with `date` and `sales` columns),
aggregates to monthly totals, generates a simple 6-month forecast using the
recent average month-over-month growth, computes forecast accuracy via a
6-month holdout backtest (if data allows), calculates growth percentage and
inventory recommendation, then writes results to a JSON file.

Requires: pandas
"""
from __future__ import annotations

import argparse
import json
import os
from dataclasses import asdict, dataclass
from datetime import datetime
from typing import Dict, List, Optional, Tuple

import numpy as np
import pandas as pd


@dataclass
class ForecastResult:
    periods: int
    last_period: str
    forecast: List[Dict[str, float]]
    forecast_total: float
    forecast_accuracy: Optional[float]
    growth_percentage: Optional[float]
    current_inventory: int
    recommended_reorder: int
    method: str
    generated_at: str


def read_sales(path: str) -> pd.DataFrame:
    """Read sales CSV. Expect columns: date, sales."""
    if not os.path.exists(path):
        raise FileNotFoundError(f"Input file not found: {path}")

    df = pd.read_csv(path)
    if 'date' not in df.columns or 'sales' not in df.columns:
        raise ValueError("Input CSV must contain 'date' and 'sales' columns")

    df['date'] = pd.to_datetime(df['date'])
    df = df.sort_values('date')
    return df


def to_monthly(df: pd.DataFrame) -> pd.Series:
    """Aggregate daily/weekly sales to monthly totals (Period index YYYY-MM)."""
    s = df.set_index('date')['sales'].resample('M').sum()
    s.index = s.index.to_period('M')
    return s


def recent_avg_growth(series: pd.Series, window: int = 6) -> float:
    """Compute average month-over-month growth using the last `window` months.

    Returns growth as a decimal (e.g. 0.05 for +5%). If insufficient data,
    returns 0.0.
    """
    if len(series) < 2:
        return 0.0

    pct = series.pct_change().dropna()
    if pct.empty:
        return 0.0

    recent = pct.tail(window)
    # Use median to be robust to outliers; fall back to mean
    try:
        g = float(recent.median())
    except Exception:
        g = float(recent.mean())

    if not np.isfinite(g):
        return 0.0
    return g


def generate_forecast(last_value: float, growth: float, months: int) -> List[float]:
    """Generate forecast for `months` ahead by applying compounded growth."""
    preds = []
    val = float(last_value)
    for _ in range(months):
        val = val * (1.0 + growth)
        preds.append(round(float(val), 2))
    return preds


def backtest_accuracy(series: pd.Series, holdout: int = 6) -> Optional[float]:
    """Compute simple backtest accuracy (1 - MAPE) using the last `holdout` months as test.

    Returns percentage (0-100) or None if not enough data.
    """
    if len(series) < holdout + 2:
        return None

    train = series[:-holdout]
    test = series[-holdout:]

    growth = recent_avg_growth(train)
    last = float(train.iloc[-1])
    preds = generate_forecast(last, growth, holdout)
    preds_arr = np.array(preds, dtype=float)
    test_arr = np.array(test.tolist(), dtype=float)
    # Avoid divide by zero; use small epsilon where test==0
    eps = 1e-6
    denom = np.where(test_arr == 0, eps, test_arr)
    mape = np.mean(np.abs((test_arr - preds_arr) / denom))
    accuracy = max(0.0, 1.0 - mape) * 100.0
    return round(float(accuracy), 2)


def compute_growth_percentage(recent: pd.Series, forecast_vals: List[float]) -> Optional[float]:
    """Compare mean of recent window (last 6 months if available) to forecast mean."""
    if recent.empty or len(forecast_vals) == 0:
        return None
    recent_window = recent.tail(6).mean()
    forecast_mean = float(np.mean(forecast_vals))
    if recent_window == 0:
        return None
    gp = (forecast_mean - recent_window) / recent_window * 100.0
    return round(float(gp), 2)


def recommend_reorder(current_inventory: int, forecast_total: float) -> int:
    """Simple recommendation: reorder what is needed to cover forecast shortfall."""
    shortfall = int(round(max(0.0, forecast_total - float(current_inventory))))
    return shortfall


def export_results(path: str, result: ForecastResult) -> None:
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(asdict(result), f, indent=2)


def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser(description='Generate simple demand forecast from historical sales CSV')
    p.add_argument('--input', '-i', default='backend/data/historical_sales.csv', help='Input CSV path (date,sales)')
    p.add_argument('--output', '-o', default='backend/forecast.json', help='Output JSON path')
    p.add_argument('--months', '-m', type=int, default=6, help='Months to forecast')
    p.add_argument('--current-inventory', '-c', type=int, default=300, help='Current on-hand inventory')
    return p.parse_args()


def main() -> None:
    args = parse_args()

    try:
        df = read_sales(args.input)
    except Exception as exc:
        print(f"Error reading input: {exc}")
        # As a helpful fallback, synthesize sample monthly data for demo
        now = pd.Timestamp.now()
        periods = pd.period_range(end=now.to_period('M'), periods=24, freq='M')
        rng = np.linspace(100, 240, len(periods))
        df = pd.DataFrame({'date': periods.to_timestamp(), 'sales': rng})
        print("Generated sample data for demo (24 months)")

    monthly = to_monthly(df)
    if monthly.empty:
        raise RuntimeError('No monthly data available after aggregation')

    growth = recent_avg_growth(monthly, window=6)
    last_period = str(monthly.index[-1])
    last_value = float(monthly.iloc[-1])
    preds = generate_forecast(last_value, growth, args.months)

    # Build forecast entries with month labels
    start = monthly.index[-1].to_timestamp()
    forecast_entries: List[Dict[str, float]] = []
    for i, v in enumerate(preds, start=1):
        period = (start + pd.DateOffset(months=i)).to_period('M')
        forecast_entries.append({'period': str(period), 'forecast': float(v)})

    forecast_total = float(sum(p['forecast'] for p in forecast_entries))
    accuracy = backtest_accuracy(monthly, holdout=min(6, len(monthly) - 1))
    growth_pct = compute_growth_percentage(monthly, [p['forecast'] for p in forecast_entries])
    recommended = recommend_reorder(args.current_inventory, forecast_total)

    result = ForecastResult(
        periods=args.months,
        last_period=last_period,
        forecast=forecast_entries,
        forecast_total=round(forecast_total, 2),
        forecast_accuracy=accuracy,
        growth_percentage=growth_pct,
        current_inventory=int(args.current_inventory),
        recommended_reorder=int(recommended),
        method='recent_avg_growth',
        generated_at=datetime.utcnow().isoformat() + 'Z',
    )

    os.makedirs(os.path.dirname(args.output) or '.', exist_ok=True)
    export_results(args.output, result)
    print(f"Forecast exported to: {args.output}")
    print(json.dumps(asdict(result), indent=2))


if __name__ == '__main__':
    main()

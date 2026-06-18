# Demand Forecasting Model Specification

## Overview
This document specifies the forecasting models and evaluation plan for the Medtronic-style demand forecasting project.

## Objectives
- Produce 1–52 week probabilistic forecasts per SKU-region.
- Provide quantiles (10/50/90) for safety-stock calculation and scenario planning.

## Inputs
- Historical shipments / sales (ERP) at weekly granularity
- Service events and field service logs (maintenance-driven demand)
- Hospital schedules / elective procedure calendars
- Promotions, marketing events, and product launches
- Lead time and supplier constraints

## Feature Engineering
- Time features: week-of-year, holiday flags, rolling averages (4/12/52)
- SKU attributes: criticality, shelf-life, pack size, sterility requirements
- Location attributes: DC lead time, transit variability
- Event flags: service call within 30 days, recall events

## Model Architecture
- Baseline: ETS or Prophet for seasonality and level
- ML adjustment: LightGBM or XGBoost trained on residuals with lagged features and causal drivers
- Deep option: Temporal Fusion Transformer or N-BEATS for complex cross-series patterns
- Hierarchical reconciliation: MinT or bottom-up approach to ensure consistency across SKU/region/product hierarchies

## Probabilistic Forecasting
- Quantile regression via LightGBM objective or distributional outputs from TFT
- Calibrate predictive intervals using backtest residuals to achieve nominal coverage

## Training & Validation
- Rolling-origin cross validation with sliding windows (e.g., 52w train / 12w test)\n+- Evaluate using WAPE, MASE, and quantile coverage metrics

## Deployment
- Model artifacts saved to model registry (MLflow) with versioning and metadata
- Daily batch scoring into feature store; API endpoint for ad-hoc scoring

## Monitoring
- Track WAPE and quantile coverage over time; trigger retrain if drift detected
- Alert on large bias or data pipeline failures

## Outputs
- Point forecasts and quantiles per SKU-region-week
- Recommended reorder quantities, ROP, and safety stock suggestions

## Example output JSON schema
```
{
  "sku": "ABC123",
  "region": "EMEA-DC1",
  "forecast_week": "2026-06-21",
  "horizon_weeks": 12,
  "point_forecast": [42, 45, ...],
  "quantiles": {"p10": [...], "p50": [...], "p90": [...]} 
}
```

## Notes
- Prioritize high-impact SKUs (service-critical and high-cost) for model complexity.

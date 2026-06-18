import React from 'react'
import { LineChart, Line, ResponsiveContainer } from 'recharts'
import type { ChartPoint } from '../types'

interface Props {
  data: ChartPoint[]
}

export const DemandTrendCard: React.FC<Props> = ({ data }) => {
  const sparkData = data.map(d => ({ month: d.month, value: d.actual ?? d.forecast ?? 0 }))

  return (
    <div className="card trend-card">
      <div className="card-header">
        <h3>Demand Trend Analysis</h3>
        <p className="muted">Recent demand movement and short-term forecast</p>
      </div>
      <div className="trend-body">
        <div className="trend-chart">
          <ResponsiveContainer width="100%" height={90}>
            <LineChart data={sparkData}>
              <Line dataKey="value" stroke="#1976d2" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="trend-legend">
          <div className="trend-item"><strong>Direction:</strong> Upward</div>
          <div className="trend-item"><strong>Momentum:</strong> Moderate</div>
        </div>
      </div>
    </div>
  )
}

export default DemandTrendCard

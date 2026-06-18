import React from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import type { ChartPoint } from '../types'

interface Props {
  data: ChartPoint[]
}

export const LineChartCard: React.FC<Props> = ({ data }) => {
  return (
    <div className="card chart-card">
      <div className="card-header">
        <h3>Actual vs Forecast Sales</h3>
        <p className="muted">Monthly — Jan to Dec</p>
      </div>
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data} margin={{ top: 12, right: 18, left: -6, bottom: 6 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
            <XAxis dataKey="month" stroke="#666" />
            <YAxis stroke="#666" />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="actual" name="Actual Sales" stroke="#1976d2" strokeWidth={2} dot={{ r: 3 }} connectNulls />
            <Line type="monotone" dataKey="forecast" name="Forecast Sales" stroke="#ff7f50" strokeWidth={2} dot={{ r: 3 }} connectNulls />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default LineChartCard

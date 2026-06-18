import React from 'react'

interface Props {
  title: string
  value: string | number
  subtitle?: string
  loading?: boolean
}

export const KpiCard: React.FC<Props> = ({ title, value, subtitle, loading = false }) => {
  return (
    <div className="card kpi-card">
      <div className="kpi-title">{title}</div>
      {loading ? (
        <div className="kpi-skeleton" />
      ) : (
        <div className="kpi-value">{value}</div>
      )}
      {subtitle && <div className="kpi-sub">{subtitle}</div>}
    </div>
  )
}

export default KpiCard

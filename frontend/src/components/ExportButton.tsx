import React from 'react'
import type { ChartPoint } from '../types'

interface Props {
  data: ChartPoint[]
}

export const ExportButton: React.FC<Props> = ({ data }) => {
  const handleExport = () => {
    const headers = ['Month','Actual','Forecast']
    const rows = data.map(d => [d.month, d.actual ?? '', d.forecast ?? ''])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'forecast_export.csv'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <button className="btn export" onClick={handleExport} type="button">Export Forecast</button>
  )
}

export default ExportButton

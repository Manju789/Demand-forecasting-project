import React from 'react'

interface Props {
  items: string[]
}

export const AIInsights: React.FC<Props> = ({ items }) => {
  return (
    <div className="card insights-card">
      <div className="card-header">
        <h3>AI Insights</h3>
      </div>
      <ul className="insights-list">
        {items.map((it, idx) => (
          <li key={idx} className="insight-item">{it}</li>
        ))}
      </ul>
    </div>
  )
}

export default AIInsights

import React from 'react'

interface Props {
  currentInventory: number
  forecastDemand: number
  recommendedReorder: number
}

export const InventoryRecommendation: React.FC<Props> = ({ currentInventory, forecastDemand, recommendedReorder }) => {
  const coverage = ((currentInventory / forecastDemand) * 100).toFixed(0)

  return (
    <div className="card inventory-card">
      <div className="card-header">
        <h3>Inventory Recommendation</h3>
      </div>
      <div className="card-body">
        <div className="inv-row"><span>Current Inventory</span><strong>{currentInventory}</strong></div>
        <div className="inv-row"><span>Forecast Demand</span><strong>{forecastDemand}</strong></div>
        <div className="inv-row"><span>Recommended Reorder Quantity</span><strong>{recommendedReorder}</strong></div>
        <div className="inv-note">Coverage: <strong>{coverage}%</strong></div>
      </div>
    </div>
  )
}

export default InventoryRecommendation

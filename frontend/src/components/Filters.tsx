import React from 'react'
import type { Product, Region } from '../types'

interface Props {
  products: Product[]
  regions: Region[]
  productId: string
  regionId: string
  onProductChange: (id: string) => void
  onRegionChange: (id: string) => void
}

export const Filters: React.FC<Props> = ({ products, regions, productId, regionId, onProductChange, onRegionChange }) => {
  return (
    <div className="filters">
      <label className="filter">
        <span>Product</span>
        <select value={productId} onChange={e => onProductChange(e.target.value)}>
          {products.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </label>

      <label className="filter">
        <span>Region</span>
        <select value={regionId} onChange={e => onRegionChange(e.target.value)}>
          {regions.map(r => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
      </label>
    </div>
  )
}

export default Filters

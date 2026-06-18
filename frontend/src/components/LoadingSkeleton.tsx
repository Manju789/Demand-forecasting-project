import React from 'react'

export const LoadingSkeleton: React.FC<{height?: number}> = ({ height = 16 }) => (
  <div className="skeleton" style={{ height }} />
)

export default LoadingSkeleton

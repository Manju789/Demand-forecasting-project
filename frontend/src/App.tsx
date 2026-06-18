
import './App.css'
import { KpiCard } from './components/KpiCard'
import { LineChartCard } from './components/LineChartCard'
import { InventoryRecommendation } from './components/InventoryRecommendation'
import { AIInsights } from './components/AIInsights'
import React from 'react'
import type { ChartPoint, Product, Region } from './types'
import Filters from './components/Filters'
import ExportButton from './components/ExportButton'
import DemandTrendCard from './components/DemandTrendCard'

const months = [
  'Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'
]

const actualSales: number[] = [120,130,128,145,155,160,172,180,190,210,225,240]
const forecastSales: number[] = [250,265,275,290,305,320]

const baseChartData: ChartPoint[] = months.map((m, i) => ({
  month: m,
  actual: actualSales[i] ?? null,
  forecast: forecastSales[i - 6] ?? null,
}))

const PRODUCTS: Product[] = [
  { id: 'all', name: 'All Products' },
  { id: 'widget-a', name: 'Widget A' },
  { id: 'widget-b', name: 'Widget B' },
]

const REGIONS: Region[] = [
  { id: 'all', name: 'All Regions' },
  { id: 'na', name: 'North America' },
  { id: 'emea', name: 'EMEA' },
]

function App() {
  const [productId, setProductId] = React.useState<string>(PRODUCTS[0].id)
  const [regionId, setRegionId] = React.useState<string>(REGIONS[0].id)
  const [loading, setLoading] = React.useState<boolean>(false)

  const [data, setData] = React.useState<ChartPoint[]>(baseChartData)

  const filteredData = React.useMemo(() => data, [data, productId, regionId])

  const handleFilterChange = (type: 'product' | 'region', id: string) => {
    setLoading(true)
    if (type === 'product') setProductId(id)
    else setRegionId(id)

    // Simulate fetching filtered data
    setTimeout(() => {
      // For demo: slightly nudge numbers when a specific product/region selected
      const modifier = id === 'all' ? 1 : id === 'widget-a' || id === 'na' ? 1.05 : 0.95
      const newData = baseChartData.map(p => ({
        ...p,
        actual: p.actual ? Math.round(p.actual * modifier) : null,
        forecast: p.forecast ? Math.round(p.forecast * modifier) : null,
      }))
      setData(newData)
      setLoading(false)
    }, 700)
  }

  const lastActual = filteredData.filter(d => d.actual !== null).slice(-1)[0]?.actual ?? 0
  const firstActual = filteredData.find(d => d.actual !== null)?.actual ?? 0
  const monthlyGrowth = firstActual > 0 ? (((lastActual - firstActual) / firstActual) * 100).toFixed(1) : '0.0'
  const forecastConfidence = '88%'

  return (
    <div className="dashboard-root">
      <header className="header">
        <div className="header-row">
          <div>
            <h1>AI-Powered Demand Forecasting Dashboard</h1>
            <p className="subtitle">Enterprise insights · Demand & inventory · Recommender</p>
          </div>
          <div className="header-actions">
            <span className="small-muted">Product</span>
          </div>
        </div>
      </header>

      <main className="grid">
        <section className="kpi-row">
          <KpiCard title="Forecast Accuracy" value="92%" subtitle="Model performance" loading={loading} />
          <KpiCard title="Total Forecast Demand" value="2193" subtitle="Next 12 months" loading={loading} />
          <KpiCard title="Forecast Confidence" value={forecastConfidence} subtitle="AI confidence score" loading={loading} />
          <KpiCard title="Monthly Growth" value={`${monthlyGrowth}%`} subtitle="Since Jan" loading={loading} />
        </section>

        <section className="main-area">
          <div className="toolbar">
            <div className="toolbar-left">
              <Filters products={PRODUCTS} regions={REGIONS} productId={productId} regionId={regionId} onProductChange={(id: string) => handleFilterChange('product', id)} onRegionChange={(id: string) => handleFilterChange('region', id)} />
            </div>
            <div className="toolbar-right">
              <ExportButton data={filteredData} />
            </div>
          </div>

          {loading ? (
            <div className="loading-area">
              <div className="loading-box" />
            </div>
          ) : (
            <LineChartCard data={filteredData} />
          )}

          <div className="two-up">
            <DemandTrendCard data={filteredData} />
            <div className="card ai-card">
              <div className="card-header"><h3>AI Recommendations</h3></div>
              <div className="card-body">
                <ul>
                  <li>Demand expected to increase by 12%</li>
                  <li>Historical trend indicates sustained growth</li>
                  <li>Inventory replenishment advised before Q4</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <aside className="side-area">
          <InventoryRecommendation currentInventory={300} forecastDemand={398} recommendedReorder={100} />
          <AIInsights items={[
            'Demand expected to increase by 12%',
            'Historical trend indicates sustained growth',
            'Inventory replenishment advised before Q4',
          ]} />
        </aside>
      </main>
      <footer className="footer">© {new Date().getFullYear()} Demand Forecasting · Built with React + TypeScript</footer>
    </div>
  )
}

export default App
 
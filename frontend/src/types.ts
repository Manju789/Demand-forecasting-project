export interface ChartPoint {
  month: string
  actual: number | null
  forecast: number | null
}

export interface Kpi {
  title: string
  value: string | number
}

export type Product = {
  id: string
  name: string
}

export type Region = {
  id: string
  name: string
}

export interface ForecastData {
  points: ChartPoint[]
  product?: Product
  region?: Region
}

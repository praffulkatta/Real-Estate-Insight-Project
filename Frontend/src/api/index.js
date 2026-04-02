import axios from 'axios'

// Change this to your backend URL in production
const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
})

// ── City API factory ─────────────────────────────────────────────────────────
// Pass city = 'pune' | 'mumbai' | etc.
export const cityApi = (city) => ({
  getSummary:  () => api.get(`/${city}/summary`),
  getStats:    () => api.get(`/${city}/stats`),
  getAreas:    (params = {}) => api.get(`/${city}/areas`, { params }),
  search:      (q) => api.get(`/${city}/search`, { params: { q } }),
  getAllGraphs: () => api.get(`/${city}/graphs/all`),
  getGraph:    (name) => api.get(`/${city}/graphs/${name}`),
  runPipeline: () => api.get(`/${city}/pipeline/run`),
  uploadCsv:   (file) => {
    const fd = new FormData()
    fd.append('file', file)
    return api.post(`/${city}/upload-csv`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
})

export const CITIES = [
  { id: 'pune',   label: 'Pune',   available: true  },
  { id: 'mumbai', label: 'Mumbai', available: true  },
  { id: 'bangalore', label: 'Bangalore', available: true  },
  { id: 'hyderabad', label: 'Hyderabad', available: false },
  { id: 'chennai',   label: 'Chennai',   available: false },
]

export const GRAPH_LIST = [
  { key: 'price_by_segment',    label: 'Price by Segment' },
  { key: 'top_expensive',       label: 'Top Expensive Areas' },
  { key: 'top_affordable',      label: 'Most Affordable' },
  { key: 'segment_avg_price',   label: 'Avg Price / Segment' },
  { key: 'price_distribution',  label: 'Price Distribution' },
  { key: 'appreciation_rank',   label: '10Y Appreciation' },
  { key: 'rental_yield',        label: 'Rental Yield' },
  { key: 'price_vs_appreciation','label': 'Price vs Growth' },
  { key: 'segment_pie',         label: 'Segment Mix' },
  { key: 'value_score_top',     label: 'Best Value Areas' },
  { key: 'heatmap',             label: 'Segment Heatmap' },
]

export default api

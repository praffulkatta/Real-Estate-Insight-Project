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
  recommend:   (payload = {}) => api.post(`/${city}/recommend`, payload),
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
  { key: 'price_by_segment', label: 'Pricing Range by Segment' },
  { key: 'top_expensive', label: 'Premium Price Leaders' },
  { key: 'top_affordable', label: 'Lower Entry-Point Areas' },
  { key: 'segment_avg_price', label: 'Average Price by Segment' },
  { key: 'price_distribution', label: 'City Price Distribution' },
  { key: 'appreciation_rank', label: 'Long-Term Growth Leaders' },
  { key: 'rental_yield', label: 'Rental Support by Segment' },
  { key: 'price_vs_appreciation', label: 'Price vs Long-Term Growth' },
  { key: 'segment_pie', label: 'Market Segment Mix' },
  { key: 'value_score_top', label: 'Best Combined Value Signals' },
  { key: 'heatmap', label: 'Segment vs Price-Tier Heatmap' },
]

export default api

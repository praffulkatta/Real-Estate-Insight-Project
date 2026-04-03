import { useState, useEffect, useCallback } from 'react'
import { cityApi } from '../api'

export function useSummary(city) {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  useEffect(() => {
    if (!city) return
    setLoading(true)
    setError(null)
    cityApi(city).getSummary()
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [city])

  return { data, loading, error }
}

export function useStats(city) {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  useEffect(() => {
    if (!city) return
    setLoading(true)
    cityApi(city).getStats()
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [city])

  return { data, loading, error }
}

export function useAreas(city, params = {}) {
  const [data, setData]     = useState([])
  const [total, setTotal]   = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  const paramsKey = JSON.stringify(params)

  useEffect(() => {
    if (!city) return
    setLoading(true)
    cityApi(city).getAreas(params)
      .then(r => { setData(r.data.areas); setTotal(r.data.total) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [city, paramsKey])

  return { data, total, loading, error }
}

export function useAllGraphs(city) {
  const [graphs, setGraphs] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  const refetch = useCallback(() => {
    if (!city) return
    setLoading(true)
    setError(null)
    cityApi(city).getAllGraphs()
      .then(r => setGraphs(r.data.graphs || {}))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [city])

  useEffect(() => { refetch() }, [refetch])

  return { graphs, loading, error, refetch }
}

export function useSearch(city, query) {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!query || query.length < 2) { setResults([]); return }
    setLoading(true)
    const timer = setTimeout(() => {
      cityApi(city).search(query)
        .then(r => setResults(r.data.results || []))
        .catch(() => setResults([]))
        .finally(() => setLoading(false))
    }, 300)
    return () => clearTimeout(timer)
  }, [city, query])

  return { results, loading }
}

export function useRecommendations(city, payload) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const payloadKey = JSON.stringify(payload || {})

  useEffect(() => {
    if (!city || !payload) return
    setLoading(true)
    setError(null)
    cityApi(city).recommend(payload)
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [city, payloadKey])

  return { data, loading, error }
}

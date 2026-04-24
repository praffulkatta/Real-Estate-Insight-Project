import React, { useState } from 'react'
import { RefreshCw, LayoutGrid, Square } from 'lucide-react'
import { useAllGraphs, useSummary, useStats } from '../hooks/useCityData'
import GraphPanel from '../components/GraphPanel'
import PageHeader from '../components/PageHeader'
import { GRAPH_LIST } from '../api'
import { getGraphInsight } from '../utils/dashboardInsights'
import './Analytics.css'

export default function Analytics({ city }) {
  const { graphs, loading, error, refetch } = useAllGraphs(city)
  const { data: eda } = useSummary(city)
  const { data: stats } = useStats(city)
  const [cols, setCols] = useState(2)
  const [filter, setFilter] = useState('all')

  const categories = [
    { key: 'all', label: 'All Graphs' },
    { key: 'price', label: 'Pricing' },
    { key: 'growth', label: 'Growth' },
    { key: 'yield', label: 'Yield' },
  ]

  const filterMap = {
    price:  ['price_by_segment', 'top_expensive', 'top_affordable', 'segment_avg_price', 'price_distribution', 'heatmap'],
    growth: ['appreciation_rank', 'price_vs_appreciation', 'segment_pie'],
    yield:  ['rental_yield', 'value_score_top'],
  }

  const visible = GRAPH_LIST.filter(g =>
    filter === 'all' ? true : (filterMap[filter] || []).includes(g.key)
  )

  return (
    <div className="page-content">
      <PageHeader
        city={city}
        title="Analytics"
        subtitle="Buyer-friendly market views for pricing, growth, and rental strength"
      >
        <div className="graph-toolbar">
          {/* Category filter */}
          <div className="filter-tabs">
            {categories.map(c => (
              <button
                key={c.key}
                className={`filter-tab ${filter === c.key ? 'active' : ''}`}
                onClick={() => setFilter(c.key)}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Col toggle */}
          <div className="col-toggle">
            <button className={cols === 1 ? 'active' : ''} onClick={() => setCols(1)} title="Single column">
              <Square size={13} />
            </button>
            <button className={cols === 2 ? 'active' : ''} onClick={() => setCols(2)} title="Two columns">
              <LayoutGrid size={13} />
            </button>
          </div>

          {/* Refresh */}
          <button className="btn-outline" onClick={refetch} disabled={loading}>
            <RefreshCw size={13} className={loading ? 'spin' : ''} />
            Refresh
          </button>
        </div>
      </PageHeader>

      {error && (
        <div className="error-banner">
          ⚠ Could not load graphs: {error}
          <button onClick={refetch}>Retry</button>
        </div>
      )}

      {loading && (
        <div className="loading-status mono">
          <span className="live-dot" /> Generating graphs from pipeline…
        </div>
      )}

      <div className={`graphs-grid cols-${cols}`}>
        {visible.map(({ key, label }) => (
          <GraphPanel
            key={key}
            title={label}
            imageB64={graphs[key]}
            loading={loading}
            insight={getGraphInsight(key, { eda, stats })}
          />
        ))}
      </div>
    </div>
  )
}


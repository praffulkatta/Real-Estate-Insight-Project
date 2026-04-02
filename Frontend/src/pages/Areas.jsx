import React, { useState } from 'react'
import { ArrowUpDown, ArrowUp, ArrowDown, Filter } from 'lucide-react'
import { useAreas } from '../hooks/useCityData'
import PageHeader from '../components/PageHeader'
import { getAreaBuyerRead, getAreaDecisionProfile, summarizeAreaCollection } from '../utils/dashboardInsights'
import './Areas.css'

const SEGMENTS = ['ALL', 'LUXURY', 'PREMIUM', 'MID RANGE', 'AFFORDABLE']

function fmt(n) {
  if (!n && n !== 0) return '—'
  return `₹${Number(n).toLocaleString('en-IN')}`
}

export default function Areas({ city }) {
  const [segment, setSegment] = useState('ALL')
  const [sortBy, setSortBy] = useState('value_score')
  const [order, setOrder] = useState('desc')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 20

  const params = {
    sort_by: sortBy,
    order,
    limit: 500,
    ...(segment !== 'ALL' ? { segment } : {}),
  }

  const { data, total, loading } = useAreas(city, params)

  const paginated = data.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalPages = Math.ceil(data.length / PAGE_SIZE)
  const areaSummary = summarizeAreaCollection(data)

  function toggleSort(col) {
    if (sortBy === col) setOrder(o => (o === 'desc' ? 'asc' : 'desc'))
    else {
      setSortBy(col)
      setOrder('desc')
    }
    setPage(1)
  }

  function SortIcon({ col }) {
    if (sortBy !== col) return <ArrowUpDown size={11} className="text-muted" />
    return order === 'desc'
      ? <ArrowDown size={11} className="text-accent" />
      : <ArrowUp size={11} className="text-accent" />
  }

  const tierColor = { Budget: 'green', 'Mid-Range': 'cyan', Premium: 'gold' }

  return (
    <div className="page-content">
      <PageHeader city={city} title="Areas Data" subtitle={`${total} localities tracked`}>
        <div className="areas-toolbar">
          <Filter size={13} className="text-muted" />
          {SEGMENTS.map(s => (
            <button
              key={s}
              className={`seg-filter-btn ${segment === s ? 'active' : ''}`}
              onClick={() => {
                setSegment(s)
                setPage(1)
              }}
            >
              {s === 'ALL' ? 'All' : s}
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="table-card">
        <div className="areas-summary-strip">
          {areaSummary.map(item => (
            <div key={item.label} className="areas-summary-item">
              <span className="areas-summary-label">{item.label}</span>
              <span className="areas-summary-count">{item.value}</span>
              <span className="areas-summary-value">{item.note}</span>
            </div>
          ))}
        </div>

        <div className="table-wrap">
          <table className="areas-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Area</th>
                <th>Segment</th>
                <th>Price Tier</th>
                <th className="sortable" onClick={() => toggleSort('price_per_sqft')}>
                  Price/sqft <SortIcon col="price_per_sqft" />
                </th>
                <th className="sortable" onClick={() => toggleSort('trend_pct')}>
                  Long-Term Growth <SortIcon col="trend_pct" />
                </th>
                <th className="sortable" onClick={() => toggleSort('rental_yield_pct')}>
                  Rental Support <SortIcon col="rental_yield_pct" />
                </th>
                <th className="sortable" onClick={() => toggleSort('value_score')}>
                  Value Signal <SortIcon col="value_score" />
                </th>
                <th>Buyer Read</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i} className="skeleton-row">
                    {Array.from({ length: 9 }).map((_, j) => (
                      <td key={j}>
                        <div className="skeleton" style={{ height: 14, borderRadius: 3 }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={9} className="no-data">
                    No areas found
                  </td>
                </tr>
              ) : (
                paginated.map((row, i) => {
                  const buyerRead = getAreaBuyerRead(row)
                  const profile = getAreaDecisionProfile(row)

                  return (
                    <tr key={row.area} className="area-row">
                      <td className="mono text-muted" style={{ fontSize: 11 }}>
                        {(page - 1) * PAGE_SIZE + i + 1}
                      </td>
                      <td className="area-name">{row.area}</td>
                      <td>
                        <span className={`seg-badge seg-${(row.segment || '').toLowerCase().replace(' ', '-')}`}>
                          {row.segment}
                        </span>
                      </td>
                      <td>
                        <span className={`tier-badge text-${tierColor[row.price_tier] || 'muted'}`}>
                          {row.price_tier || '—'}
                        </span>
                      </td>
                      <td className="mono">{fmt(row.price_per_sqft)}</td>
                      <td className={`mono ${row.trend_pct >= 150 ? 'text-green' : row.trend_pct >= 100 ? 'text-accent' : 'text-secondary'}`}>
                        {row.trend_pct != null ? `${row.trend_pct}%` : '—'}
                      </td>
                      <td className={`mono ${row.rental_yield_pct >= 4 ? 'text-gold' : 'text-secondary'}`}>
                        {row.rental_yield_pct != null ? `${row.rental_yield_pct}%` : '—'}
                      </td>
                      <td>
                        <div className="score-bar-wrap">
                          <span className="mono text-green" style={{ fontSize: 12 }}>
                            {row.value_score?.toFixed(1) ?? '—'}
                          </span>
                          <div className="score-bar-track">
                            <div
                              className="score-bar-fill"
                              style={{ width: `${Math.min(100, (row.value_score / 200) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className={`buyer-read buyer-read-${buyerRead.tone}`}>
                          <div className="buyer-read-label">{buyerRead.label}</div>
                          <div className="buyer-read-note">{buyerRead.note}</div>
                          <div className="buyer-read-fit">Best for: {profile.bestFor}</div>
                          <div className="buyer-read-watch">Watch: {profile.concerns[0]}</div>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <span className="mono text-muted" style={{ fontSize: 11 }}>
              {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, data.length)} of {data.length}
            </span>
            <div className="page-btns">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .map((p, idx, arr) => (
                  <React.Fragment key={p}>
                    {idx > 0 && arr[idx - 1] !== p - 1 && <span className="text-muted">…</span>}
                    <button className={p === page ? 'active' : ''} onClick={() => setPage(p)}>
                      {p}
                    </button>
                  </React.Fragment>
                ))}
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>→</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

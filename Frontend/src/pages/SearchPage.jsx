import React, { useState } from 'react'
import { Search as SearchIcon, MapPin, TrendingUp, Percent, Star } from 'lucide-react'
import { useSearch } from '../hooks/useCityData'
import PageHeader from '../components/PageHeader'
import { getAreaDecisionProfile } from '../utils/dashboardInsights'
import './SearchPage.css'

function fmt(n) {
  if (!n && n !== 0) return '—'
  return `₹${Number(n).toLocaleString('en-IN')}`
}

export default function SearchPage({ city }) {
  const [query, setQuery] = useState('')
  const { results, loading } = useSearch(city, query)

  const tierColor = { Budget: 'var(--green)', 'Mid-Range': 'var(--accent)', Premium: 'var(--gold)' }

  return (
    <div className="page-content">
      <PageHeader city={city} title="Search" subtitle="Find and compare specific localities" />

      <div className="search-box-wrap">
        <div className="search-box">
          <SearchIcon size={18} className="search-icon" />
          <input
            className="search-input"
            type="text"
            placeholder={`Search areas in ${city.charAt(0).toUpperCase() + city.slice(1)}…`}
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
          />
          {loading && <span className="search-loading mono">searching…</span>}
        </div>
        {query.length > 0 && query.length < 2 && (
          <p className="search-hint mono">Type at least 2 characters</p>
        )}
      </div>

      {results.length > 0 && (
        <div className="results-grid">
          {results.map(area => {
            const profile = getAreaDecisionProfile(area)

            return (
              <div key={area.area} className="area-card">
                <div className="area-card-header">
                  <div className="area-card-name">
                    <MapPin size={14} className="text-accent" />
                    {area.area}
                  </div>
                  <span className={`seg-badge seg-${(area.segment || '').toLowerCase().replace(' ', '-')}`}>
                    {area.segment}
                  </span>
                </div>

                <div className="area-card-price">
                  <span className="mono">{fmt(area.price_per_sqft)}</span>
                  <span className="text-muted" style={{ fontSize: 12 }}>/ sqft</span>
                </div>

                <div className="area-card-stats">
                  <div className="area-stat">
                    <TrendingUp size={12} className="text-green" />
                    <span className="text-secondary" style={{ fontSize: 12 }}>10Y Growth</span>
                    <span className="mono text-green">{area.trend_pct != null ? `${area.trend_pct}%` : '—'}</span>
                  </div>
                  <div className="area-stat">
                    <Percent size={12} className="text-gold" />
                    <span className="text-secondary" style={{ fontSize: 12 }}>Rental Yield</span>
                    <span className="mono text-gold">{area.rental_yield_pct != null ? `${area.rental_yield_pct}%` : '—'}</span>
                  </div>
                  <div className="area-stat">
                    <Star size={12} className="text-accent" />
                    <span className="text-secondary" style={{ fontSize: 12 }}>Value Score</span>
                    <span className="mono text-accent">{area.value_score?.toFixed(1) ?? '—'}</span>
                  </div>
                </div>

                {area.price_tier && (
                  <div
                    className="area-tier-bar"
                    style={{ borderColor: tierColor[area.price_tier] || 'var(--border)' }}
                  >
                    <span style={{ color: tierColor[area.price_tier] || 'var(--text-muted)', fontSize: 11 }}>
                      {area.price_tier} Tier
                    </span>
                  </div>
                )}

                <div className={`area-recommendation area-recommendation-${profile.tone}`}>
                  <div className="area-recommendation-tag">{profile.label}</div>
                  <div className="area-recommendation-best">Best for: {profile.bestFor}</div>
                  <div className="area-recommendation-body">{profile.recommendation}</div>
                  <div className="area-recommendation-grid">
                    <div>
                      <div className="area-rec-label">Strengths</div>
                      <div className="area-rec-text">{profile.strengths.join(' • ')}</div>
                    </div>
                    <div>
                      <div className="area-rec-label">Watchouts</div>
                      <div className="area-rec-text">{profile.concerns.join(' • ')}</div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {query.length >= 2 && !loading && results.length === 0 && (
        <div className="no-results">
          <SearchIcon size={32} className="text-muted" />
          <p className="mono text-muted">No areas found for "{query}"</p>
        </div>
      )}

      {!query && (
        <div className="search-empty">
          <div className="search-empty-icon">
            <SearchIcon size={28} className="text-muted" />
          </div>
          <p className="mono text-muted">Start typing to search localities</p>
        </div>
      )}
    </div>
  )
}

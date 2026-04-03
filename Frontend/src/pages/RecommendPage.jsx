import React, { useMemo, useState } from 'react'
import { SlidersHorizontal, Target, IndianRupee, ShieldCheck, Building2 } from 'lucide-react'
import { useRecommendations } from '../hooks/useCityData'
import PageHeader from '../components/PageHeader'
import { formatCompactInr } from '../utils/dashboardInsights'
import './RecommendPage.css'

const GOALS = [
  { value: 'self_use', label: 'Self Use' },
  { value: 'investment', label: 'Investment' },
  { value: 'rental', label: 'Rental Income' },
]

const RISK_LEVELS = [
  { value: 'low', label: 'Low Risk' },
  { value: 'medium', label: 'Balanced' },
  { value: 'high', label: 'Higher Upside' },
]

const SEGMENTS = [
  { value: '', label: 'Any Segment' },
  { value: 'AFFORDABLE', label: 'Affordable' },
  { value: 'MID RANGE', label: 'Mid Range' },
  { value: 'PREMIUM', label: 'Premium' },
  { value: 'LUXURY', label: 'Luxury' },
]

function fmt(n) {
  if (!n && n !== 0) return '—'
  return `₹${Number(n).toLocaleString('en-IN')}`
}

export default function RecommendPage({ city }) {
  const [goal, setGoal] = useState('self_use')
  const [maxPrice, setMaxPrice] = useState(10000)
  const [risk, setRisk] = useState('medium')
  const [segment, setSegment] = useState('')

  const payload = useMemo(() => ({
    goal,
    max_price_per_sqft: Number(maxPrice),
    risk_appetite: risk,
    segment_preference: segment || null,
    limit: 6,
  }), [goal, maxPrice, risk, segment])

  const { data, loading, error } = useRecommendations(city, payload)
  const recommendations = data?.recommendations || []

  return (
    <div className="page-content">
      <PageHeader
        city={city}
        title="Find My Area"
        subtitle="Rank localities by your budget comfort, investment goal, and risk appetite"
      />

      <div className="recommend-layout">
        <section className="recommend-controls">
          <div className="recommend-section-title">
            <SlidersHorizontal size={15} />
            <span>Buyer Preferences</span>
          </div>

          <div className="control-group">
            <label className="control-label">Goal</label>
            <div className="pill-row">
              {GOALS.map(item => (
                <button
                  key={item.value}
                  className={`pill-btn ${goal === item.value ? 'active' : ''}`}
                  onClick={() => setGoal(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <label className="control-label">Comfortable price per sqft</label>
            <div className="range-head">
              <span className="mono text-secondary">Target budget</span>
              <strong>{fmt(maxPrice)}</strong>
            </div>
            <input
              className="range-input"
              type="range"
              min="3000"
              max="25000"
              step="250"
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
            />
            <div className="range-meta">
              <span>₹3,000</span>
              <span>₹25,000</span>
            </div>
          </div>

          <div className="control-group">
            <label className="control-label">Risk appetite</label>
            <div className="pill-row">
              {RISK_LEVELS.map(item => (
                <button
                  key={item.value}
                  className={`pill-btn ${risk === item.value ? 'active' : ''}`}
                  onClick={() => setRisk(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <label className="control-label">Segment preference</label>
            <select className="segment-select" value={segment} onChange={e => setSegment(e.target.value)}>
              {SEGMENTS.map(item => (
                <option key={item.value || 'any'} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>

          <div className="recommend-note">
            This version ranks areas using the data currently available in your project: price per sqft, long-term growth, rental yield, value score, and price tier.
          </div>
        </section>

        <section className="recommend-results">
          <div className="recommend-summary">
            <div className="summary-kpi">
              <Target size={15} />
              <div>
                <div className="summary-label">Goal</div>
                <div className="summary-value">{GOALS.find(item => item.value === goal)?.label}</div>
              </div>
            </div>
            <div className="summary-kpi">
              <IndianRupee size={15} />
              <div>
                <div className="summary-label">Budget comfort</div>
                <div className="summary-value">{formatCompactInr(maxPrice)}</div>
              </div>
            </div>
            <div className="summary-kpi">
              <ShieldCheck size={15} />
              <div>
                <div className="summary-label">Risk style</div>
                <div className="summary-value">{RISK_LEVELS.find(item => item.value === risk)?.label}</div>
              </div>
            </div>
            <div className="summary-kpi">
              <Building2 size={15} />
              <div>
                <div className="summary-label">Segment</div>
                <div className="summary-value">{SEGMENTS.find(item => item.value === segment)?.label || 'Any Segment'}</div>
              </div>
            </div>
          </div>

          {error ? <div className="recommend-error">Could not load recommendations: {error}</div> : null}

          {loading ? (
            <div className="recommend-grid">
              {[1, 2, 3].map(i => <div key={i} className="recommend-skeleton skeleton" />)}
            </div>
          ) : (
            <div className="recommend-grid">
              {recommendations.map((item, index) => (
                <article key={item.area} className="recommend-card">
                  <div className="recommend-card-head">
                    <div>
                      <div className="recommend-rank mono">#{index + 1} match</div>
                      <h3 className="recommend-area">{item.area}</h3>
                      <div className="recommend-meta">
                        <span>{item.segment}</span>
                        <span>{item.price_tier}</span>
                      </div>
                    </div>
                    <div className="recommend-score-wrap">
                      <div className="recommend-score">{item.overall_score}</div>
                      <div className="recommend-score-label">overall</div>
                    </div>
                  </div>

                  <div className="recommend-pricing">
                    <span className="mono">{fmt(item.price_per_sqft)}</span>
                    <span className="text-muted">/ sqft</span>
                  </div>

                  <div className="recommend-breakdown">
                    {Object.entries(item.score_breakdown || {}).map(([key, value]) => (
                      <div key={key} className="breakdown-item">
                        <div className="breakdown-top">
                          <span>{key.replace('_', ' ')}</span>
                          <span className="mono">{value}</span>
                        </div>
                        <div className="breakdown-bar">
                          <div className="breakdown-fill" style={{ width: `${Math.min(100, value)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="recommend-columns">
                    <div>
                      <div className="recommend-column-label">Strengths</div>
                      <ul className="recommend-list">
                        {(item.strengths || []).map(point => <li key={point}>{point}</li>)}
                      </ul>
                    </div>
                    <div>
                      <div className="recommend-column-label">Watchouts</div>
                      <ul className="recommend-list recommend-list-muted">
                        {(item.concerns || []).map(point => <li key={point}>{point}</li>)}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

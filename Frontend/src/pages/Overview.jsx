import React from 'react'
import {
  TrendingUp, Building2, IndianRupee, MapPin,
  Star, ArrowUpRight, Percent, Award
} from 'lucide-react'
import { useSummary, useStats } from '../hooks/useCityData'
import StatCard from '../components/StatCard'
import PageHeader from '../components/PageHeader'
import { getBuyerPlaybook, getOverviewSignals } from '../utils/dashboardInsights'
import './Overview.css'

function fmt(n) {
  if (!n && n !== 0) return '—'
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`
  return `₹${Number(n).toLocaleString('en-IN')}`
}

export default function Overview({ city }) {
  const { data: eda, loading: edaLoading } = useSummary(city)
  const { data: stats, loading: statsLoading } = useStats(city)

  const loading = edaLoading || statsLoading

  const priceStats = eda?.price_stats || {}
  const marketSignals = getOverviewSignals(eda, stats)
  const buyerPlaybook = getBuyerPlaybook(eda, stats)

  return (
    <div className="page-content animate-slide-up">
      <PageHeader
        city={city}
        title="Overview"
        subtitle={`Decision-first property dashboard for ${city.charAt(0).toUpperCase() + city.slice(1)} buyers`}
      />

      {/* KPI Strip */}
      <div className="kpi-grid">
        <StatCard
          label="Total Areas"
          value={loading ? '...' : eda?.total_areas}
          sub="tracked localities"
          accent="cyan"
          icon={MapPin}
          delay={0}
        />
        <StatCard
          label="Avg Price / sqft"
          value={loading ? '...' : fmt(priceStats.mean)}
          sub="across all segments"
          accent="gold"
          icon={IndianRupee}
          delay={60}
        />
        <StatCard
          label="Max Price / sqft"
          value={loading ? '...' : fmt(priceStats.max)}
          sub="highest in city"
          accent="red"
          icon={TrendingUp}
          delay={120}
        />
        <StatCard
          label="Min Price / sqft"
          value={loading ? '...' : fmt(priceStats.min)}
          sub="most affordable"
          accent="green"
          icon={Building2}
          delay={180}
        />
      </div>

      <div className="market-snapshot">
        {marketSignals.map(signal => (
          <div key={signal.label} className="snapshot-card">
            <div className="snapshot-label">{signal.label}</div>
            <div className="snapshot-value">{signal.value}</div>
            <p className="snapshot-note">{signal.note}</p>
          </div>
        ))}
      </div>

      <div className="buyer-playbook">
        {buyerPlaybook.map(item => (
          <div key={item.title} className={`playbook-card playbook-${item.tone}`}>
            <div className="playbook-kicker">{item.title}</div>
            <div className="playbook-headline">{item.headline}</div>
            <p className="playbook-body">{item.body}</p>
          </div>
        ))}
      </div>

      {/* Segment breakdown */}
      <div className="two-col">
        {/* Segments */}
        <div className="info-card">
          <div className="info-card-header">
            <Building2 size={14} className="text-accent" />
            <span>Segment Distribution</span>
          </div>
          {loading ? (
            <div className="loading-rows">
              {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 36, borderRadius: 6 }} />)}
            </div>
          ) : (
            <div className="segment-list">
              {Object.entries(eda?.segment_distribution || {}).map(([seg, count]) => {
                const total = eda?.total_areas || 1
                const pct = Math.round((count / total) * 100)
                const segStats = stats?.by_segment?.find(s => s.segment === seg)
                return (
                  <div key={seg} className="segment-row">
                    <div className="segment-row-top">
                      <span className={`seg-badge seg-${seg.toLowerCase().replace(' ', '-')}`}>{seg}</span>
                      <span className="mono text-secondary" style={{ fontSize: 12 }}>{count} areas</span>
                      <span className="mono text-muted" style={{ fontSize: 11, marginLeft: 'auto' }}>
                        {segStats ? fmt(segStats.avg_price) + ' avg' : ''}
                      </span>
                    </div>
                    <div className="seg-bar-track">
                      <div className="seg-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="mono text-muted" style={{ fontSize: 10 }}>{pct}%</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Price correlation */}
        <div className="info-card">
          <div className="info-card-header">
            <Percent size={14} className="text-accent" />
            <span>Statistical Insights</span>
          </div>
          {loading ? (
            <div className="loading-rows">
              {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 28, borderRadius: 4 }} />)}
            </div>
          ) : (
            <div className="insights-list">
              <div className="insight-row">
                <span className="text-secondary">Median price</span>
                <span className="mono">{fmt(priceStats['50%'])}</span>
              </div>
              <div className="insight-row">
                <span className="text-secondary">Std deviation</span>
                <span className="mono">{fmt(priceStats.std)}</span>
              </div>
              <div className="insight-row">
                <span className="text-secondary">Price–Growth correlation</span>
                <span className={`mono ${stats?.price_vs_trend_correlation > 0 ? 'text-green' : 'text-red'}`}>
                  {stats?.price_vs_trend_correlation ?? '—'}
                </span>
              </div>
              <div className="insight-row">
                <span className="text-secondary">Avg rental yield</span>
                <span className="mono text-gold">
                  {stats?.rental_yield_stats?.mean
                    ? `${Number(stats.rental_yield_stats.mean).toFixed(2)}%`
                    : '—'}
                </span>
              </div>
              <div className="insight-row">
                <span className="text-secondary">Segment count</span>
                <span className="mono">
                  {Object.keys(eda?.segment_distribution || {}).length}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Top 5 lists */}
      <div className="three-col">
        <TopList
          title="Most Expensive"
          icon={<TrendingUp size={14} />}
          items={eda?.top5_expensive}
          loading={loading}
          valueKey="price_per_sqft"
          color="red"
        />
        <TopList
          title="Most Affordable"
          icon={<Award size={14} />}
          items={eda?.top5_affordable}
          loading={loading}
          valueKey="price_per_sqft"
          color="green"
        />
        <TopList
          title="Top Appreciation"
          icon={<ArrowUpRight size={14} />}
          items={eda?.top5_appreciation}
          loading={loading}
          valueKey="trend_pct"
          suffix="%"
          color="cyan"
        />
      </div>
    </div>
  )
}

function TopList({ title, icon, items, loading, valueKey, suffix = '', color }) {
  return (
    <div className="info-card">
      <div className="info-card-header">
        <span className={`text-${color}`}>{icon}</span>
        <span>{title}</span>
      </div>
      {loading ? (
        <div className="loading-rows">
          {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: 24, borderRadius: 4 }} />)}
        </div>
      ) : (
        <ol className="top-list">
          {(items || []).map((item, i) => (
            <li key={i} className="top-list-item">
              <span className="top-rank mono">{i + 1}</span>
              <span className="top-area">{item.area}</span>
              <span className={`top-val mono text-${color}`}>
                {suffix === '%'
                  ? `${item[valueKey]}%`
                  : `₹${Number(item[valueKey]).toLocaleString('en-IN')}`
                }
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}


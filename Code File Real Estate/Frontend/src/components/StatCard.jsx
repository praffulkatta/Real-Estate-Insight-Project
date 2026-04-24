import React from 'react'
import './StatCard.css'

export default function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent = 'cyan',
  delay = 0,
}) {
  return (
    <div
      className={`stat-card accent-${accent}`}
      style={{ animationDelay: `${Number(delay) || 0}ms` }}
    >
      <div className="stat-card-icon" aria-hidden="true">
        {Icon ? <Icon size={18} /> : null}
      </div>
      <div className="stat-card-body">
        <div className="stat-card-label">{label}</div>
        <div className="stat-card-value">{value}</div>
        {sub ? <div className="stat-card-sub">{sub}</div> : null}
      </div>
    </div>
  )
}

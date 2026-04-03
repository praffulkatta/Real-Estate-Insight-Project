import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, BarChart3, Table2, Search, Compass,
  Upload, Settings, Building2, ChevronRight
} from 'lucide-react'
import { CITIES } from '../api'
import './Sidebar.css'

const NAV = [
  { to: 'overview',  icon: LayoutDashboard, label: 'Overview'   },
  { to: 'recommend', icon: Compass,          label: 'Find My Area' },
  { to: 'graphs',    icon: BarChart3,        label: 'Analytics'  },
  { to: 'areas',     icon: Table2,           label: 'Areas Data' },
  { to: 'search',    icon: Search,           label: 'Search'     },
  { to: 'upload',    icon: Upload,           label: 'Upload CSV' },
]

export default function Sidebar({ city, onCityChange }) {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Building2 size={20} />
        </div>
        <div>
          <div className="logo-name">PropIntel</div>
          <div className="logo-sub mono">Analytics v1.0</div>
        </div>
      </div>

      {/* City selector */}
      <div className="sidebar-section">
        <div className="sidebar-label">CITY</div>
        <div className="city-list">
          {CITIES.map(c => (
            <button
              key={c.id}
              className={`city-btn ${city === c.id ? 'active' : ''} ${!c.available ? 'disabled' : ''}`}
              onClick={() => c.available && onCityChange(c.id)}
              title={!c.available ? 'Coming soon' : ''}
            >
              <span className={`city-dot ${c.available ? 'live' : 'offline'}`} />
              {c.label}
              {!c.available && <span className="badge-soon">soon</span>}
              {city === c.id && <ChevronRight size={12} className="city-chevron" />}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="sidebar-section">
        <div className="sidebar-label">NAVIGATION</div>
        <nav className="sidebar-nav">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={`/${city}/${to}`}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={16} className="nav-icon" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="mono text-muted" style={{ fontSize: 10 }}>
          DATA PIPELINE ACTIVE
        </div>
        <div className="live-indicator">
          <span className="live-dot" />
          <span className="mono" style={{ fontSize: 10 }}>LIVE</span>
        </div>
      </div>
    </aside>
  )
}

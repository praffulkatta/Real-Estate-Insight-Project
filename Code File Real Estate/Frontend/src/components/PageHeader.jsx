import React from 'react'
import './PageHeader.css'

export default function PageHeader({ city, title, subtitle, children }) {
  return (
    <div className="page-header">
      <div className="page-header-left">
        <div className="page-breadcrumb mono">
          <span className="text-muted">propintel</span>
          <span className="text-muted"> / </span>
          <span className="text-accent">{city}</span>
          <span className="text-muted"> / </span>
          <span>{title.toLowerCase()}</span>
        </div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {children && <div className="page-header-right">{children}</div>}
    </div>
  )
}
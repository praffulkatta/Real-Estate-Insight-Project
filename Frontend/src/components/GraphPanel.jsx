import React, { useState } from 'react'
import { Maximize2, X } from 'lucide-react'
import './GraphPanel.css'

export default function GraphPanel({ title, imageB64, loading }) {
  const [expanded, setExpanded] = useState(false)

  if (loading) {
    return (
      <div className="graph-panel">
        <div className="graph-panel-header">
          <span className="graph-panel-title">{title}</span>
        </div>
        <div className="graph-skeleton skeleton" />
      </div>
    )
  }

  if (!imageB64) {
    return (
      <div className="graph-panel graph-empty">
        <div className="graph-panel-header">
          <span className="graph-panel-title">{title}</span>
        </div>
        <div className="graph-no-data">No data available</div>
      </div>
    )
  }

  return (
    <>
      <div className="graph-panel">
        <div className="graph-panel-header">
          <span className="graph-panel-title">{title}</span>
          <button className="graph-expand-btn" onClick={() => setExpanded(true)} title="Expand">
            <Maximize2 size={13} />
          </button>
        </div>
        <div className="graph-img-wrap">
          <img
            src={`data:image/png;base64,${imageB64}`}
            alt={title}
            className="graph-img"
            loading="lazy"
          />
        </div>
      </div>

      {/* Lightbox */}
      {expanded && (
        <div className="graph-lightbox" onClick={() => setExpanded(false)}>
          <button className="lightbox-close" onClick={() => setExpanded(false)}>
            <X size={18} />
          </button>
          <div className="lightbox-inner" onClick={e => e.stopPropagation()}>
            <div className="lightbox-title">{title}</div>
            <img
              src={`data:image/png;base64,${imageB64}`}
              alt={title}
              className="lightbox-img"
            />
          </div>
        </div>
      )}
    </>
  )
}
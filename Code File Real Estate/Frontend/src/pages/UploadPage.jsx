import React, { useState, useRef } from 'react'
import { Upload, FileText, CheckCircle, AlertCircle, X } from 'lucide-react'
import { cityApi } from '../api'
import PageHeader from '../components/PageHeader'
import './UploadPage.css'

export default function UploadPage({ city }) {
  const [file, setFile]       = useState(null)
  const [status, setStatus]   = useState(null) // 'uploading' | 'success' | 'error'
  const [message, setMessage] = useState('')
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()

  function handleFile(f) {
    if (!f) return
    if (!f.name.endsWith('.csv')) { setStatus('error'); setMessage('Only CSV files are accepted'); return }
    setFile(f)
    setStatus(null)
    setMessage('')
  }

  async function handleUpload() {
    if (!file) return
    setStatus('uploading')
    setMessage('')
    try {
      const res = await cityApi(city).uploadCsv(file)
      setStatus('success')
      setMessage(res.data.message)
    } catch (e) {
      setStatus('error')
      setMessage(e.response?.data?.detail || e.message || 'Upload failed')
    }
  }

  function onDrop(e) {
    e.preventDefault(); setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  return (
    <div className="page-content">
      <PageHeader
        city={city}
        title="Upload CSV"
        subtitle={`Replace the ${city} real estate dataset. Pipeline reloads automatically.`}
      />

      <div className="upload-layout">
        {/* Drop zone */}
        <div
          className={`drop-zone ${dragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            style={{ display: 'none' }}
            onChange={e => handleFile(e.target.files[0])}
          />
          {file ? (
            <>
              <FileText size={36} className="text-accent" />
              <div className="drop-filename">{file.name}</div>
              <div className="drop-size mono text-muted">
                {(file.size / 1024).toFixed(1)} KB
              </div>
              <button
                className="drop-clear"
                onClick={e => { e.stopPropagation(); setFile(null); setStatus(null) }}
              >
                <X size={14} /> Remove
              </button>
            </>
          ) : (
            <>
              <Upload size={36} className="text-muted" />
              <div className="drop-title">Drop CSV here or click to browse</div>
              <div className="drop-hint mono text-muted">Only .csv files accepted</div>
            </>
          )}
        </div>

        {/* Info panel */}
        <div className="upload-info-col">
          <div className="info-card">
            <div className="info-card-header">
              <FileText size={14} className="text-accent" />
              <span>Expected CSV Format</span>
            </div>
            <div className="csv-preview">
              <pre className="mono">{`PUNE AREA,Segment,Price per sqft,Pricing trends,rentel yield
Baner,PREMIUM,₹12500/ sq.ft,180.0% in 10Y,3.5%
Wakad,MID RANGE,₹8200/ sq.ft,175.0% in 10Y,3.5%
Katraj,AFFORDABLE,₹5500/ sq.ft,130.0% in 10Y,4.5%`}</pre>
            </div>
            <ul className="csv-rules">
              <li><span className="text-accent">✓</span> Headers: Area, Segment, Price/sqft, Trends, Yield</li>
              <li><span className="text-accent">✓</span> Price format: ₹10,650/ sq.ft or 10650</li>
              <li><span className="text-accent">✓</span> Trend format: 195.8% in 10Y or 195.8%</li>
              <li><span className="text-accent">✓</span> Yield: 3% or NA for missing</li>
              <li><span className="text-gold">⚡</span> Pipeline auto-reloads after upload</li>
            </ul>
          </div>

          {file && (
            <button
              className={`upload-btn ${status === 'uploading' ? 'loading' : ''}`}
              onClick={handleUpload}
              disabled={status === 'uploading'}
            >
              {status === 'uploading' ? (
                <><span className="spinner" />Uploading…</>
              ) : (
                <><Upload size={16} />Upload {file.name}</>
              )}
            </button>
          )}

          {status === 'success' && (
            <div className="status-msg success">
              <CheckCircle size={16} />
              <span>{message}</span>
            </div>
          )}
          {status === 'error' && (
            <div className="status-msg error">
              <AlertCircle size={16} />
              <span>{message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


import React, { useState } from 'react'
import { Routes, Route, Navigate, useNavigate, useParams } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Overview from './pages/Overview'
import RecommendPage from './pages/RecommendPage'
import Analytics from './pages/Analytics'
import Areas from './pages/Areas'
import SearchPage from './pages/SearchPage'
import UploadPage from './pages/UploadPage'
import './App.css'

function CityLayout() {
  const { city } = useParams()
  const navigate  = useNavigate()

  function handleCityChange(newCity) {
    navigate(`/${newCity}/overview`)
  }

  return (
    <div className="app-layout">
      <Sidebar city={city} onCityChange={handleCityChange} />
      <main className="app-main">
        <div className="app-main-inner">
          <Routes>
            <Route path="overview" element={<Overview city={city} />} />
            <Route path="recommend" element={<RecommendPage city={city} />} />
            <Route path="graphs"   element={<Analytics city={city} />} />
            <Route path="areas"    element={<Areas city={city} />} />
            <Route path="search"   element={<SearchPage city={city} />} />
            <Route path="upload"   element={<UploadPage city={city} />} />
            <Route path="*"        element={<Navigate to="overview" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/pune/overview" replace />} />
      <Route path="/:city/*" element={<CityLayout />} />
    </Routes>
  )
}

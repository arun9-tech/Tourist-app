// src/App.jsx
import React, { useState } from 'react';
import { Route, Routes, Navigate, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import TouristDashboard from './pages/TouristDashboard';
import PoliceDashboard from './pages/PoliceDashboard';
import ExplorePage from './pages/ExplorePage';
import DestinationMapPage from './pages/DestinationMapPage';
import Navbar from './components/common/Navbar';


function App() {
  const [userRole, setUserRole] = useState('tourist'); // Default to tourist role
  const location = useLocation();

  return (
    <>
      {/* The Navbar component no longer needs the userRole prop */}
      {userRole && <Navbar />}
      <main className={location.pathname === '/' ? '' : 'container'}>
        <Routes>
          {/* Main Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/explore/:destinationId" element={<DestinationMapPage />} />
          <Route path="/tourist" element={<TouristDashboard />} />
          <Route path="/dashboard" element={<PoliceDashboard />} />
          
          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/home" />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
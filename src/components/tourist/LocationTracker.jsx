// src/components/tourist/LocationTracker.jsx
import React, { useState, useEffect } from 'react';
import { FaMapMarkerAlt, FaSpinner, FaTimesCircle } from 'react-icons/fa';

const LocationTracker = ({ onLocationUpdate }) => {
  const [status, setStatus] = useState('Find your current location by clicking the button below.');
  const [isLoading, setIsLoading] = useState(false);

  const handleGetLocation = () => {
    console.log('Location button clicked');
    
    // Check if geolocation is supported
    if (!navigator.geolocation) {
      console.error('Geolocation not supported');
      setStatus('Geolocation is not supported by your browser.');
      return;
    }

    console.log('Geolocation supported');
    console.log('Protocol:', location.protocol);
    console.log('Hostname:', location.hostname);

    // Check if running on HTTPS (required for some browsers)
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
      console.error('HTTPS required');
      setStatus('Geolocation requires HTTPS. Please use a secure connection or localhost.');
      return;
    }

    console.log('Starting geolocation request...');
    setIsLoading(true);
    setStatus('Requesting your location...');

    // Geolocation API call
    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log('Position received:', position);
        setIsLoading(false);
        setStatus('Location found successfully!');
        const { latitude, longitude } = position.coords;
        console.log('Coordinates:', { lat: latitude, lng: longitude });
        console.log('Accuracy:', position.coords.accuracy, 'meters');
        // Pass the new location up to the parent component
        onLocationUpdate({ lat: latitude, lng: longitude });
      },
      (error) => {
        setIsLoading(false);
        console.error('Error getting location:', error);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            console.error('Location permission denied');
            setStatus('Location permission denied. Please click the location icon 📍 in your browser address bar and allow location access, then try again.');
            break;
          case error.POSITION_UNAVAILABLE:
            setStatus('Location information is unavailable. Please check your device location settings.');
            break;
          case error.TIMEOUT:
            setStatus('The request to get user location timed out. Please try again.');
            break;
          default:
            setStatus('An unknown error occurred. Please ensure location services are enabled.');
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  // TEST: Manual location setter
  const handleTestLocation = () => {
    console.log('Setting test location - Centurion University');
    const testLocation = { lat: 17.8150, lng: 83.0989 }; // Centurion University coordinates
    setStatus('Test location set: Centurion University');
    onLocationUpdate(testLocation);
  };

  return (
    <div className="location-card">
      <h4>Live Location Tracker</h4>
      <button onClick={handleGetLocation} disabled={isLoading} className="location-button">
        <FaMapMarkerAlt /> {isLoading ? 'Locating...' : 'Get My Current Location'}
      </button>
      
      {/* TEST BUTTON */}
      <button onClick={handleTestLocation} style={{background: 'green', color: 'white', border: 'none', padding: '10px', margin: '10px 0', cursor: 'pointer', width: '100%'}}>
        🎯 TEST: Set Centurion University Location
      </button>
      
      <div className="location-status">
        {isLoading ? <FaSpinner className="spinner" /> : (status.includes('denied') || status.includes('error')) && <FaTimesCircle style={{ color: 'var(--danger-color)' }} />}
        <p>{status}</p>
      </div>
    </div>
  );
};

export default LocationTracker;
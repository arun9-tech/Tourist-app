import express from 'express';
import { 
  findTouristById, 
  updateTourist, 
  getNearbyTourists,
  getAllTourists,
  verifyToken as verifyTokenFromStore 
} from '../utils/dataStore.js';

const router = express.Router();

// Middleware to verify JWT token
const verifyToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = verifyTokenFromStore(token);
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    const tourist = findTouristById(decoded.id);

    if (!tourist) {
      return res.status(404).json({
        success: false,
        message: 'Tourist not found'
      });
    }

    req.tourist = tourist;
    req.touristId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

// Get nearby tourists
router.get('/nearby', verifyToken, async (req, res) => {
  try {
    const { lat, lng, radius = 5 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const nearbyTourists = getNearbyTourists(parseFloat(lat), parseFloat(lng), req.touristId, parseFloat(radius));

    // Remove sensitive information
    const sanitizedTourists = nearbyTourists.map(t => ({
      id: t.id,
      name: t.name,
      nationality: t.nationality,
      currentLocation: t.currentLocation,
      isOnline: t.isOnline,
      lastSeen: t.lastSeen
    }));

    res.status(200).json({
      success: true,
      data: {
        tourists: sanitizedTourists,
        count: sanitizedTourists.length,
        radius: parseFloat(radius)
      }
    });

  } catch (error) {
    console.error('Nearby tourists error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch nearby tourists',
      error: error.message
    });
  }
});

// Get famous places (mock data)
router.get('/famous-places', verifyToken, async (req, res) => {
  try {
    const { lat, lng, radius = 10 } = req.query;

    // Mock famous places data
    const famousPlaces = [
      {
        id: 1,
        name: 'Kamakhya Temple',
        description: 'Ancient Hindu temple dedicated to the goddess Kamakhya',
        location: { lat: 26.1445, lng: 91.7362 },
        category: 'Religious',
        rating: 4.8,
        distance: 2.5
      },
      {
        id: 2,
        name: 'Assam State Zoo',
        description: 'Home to diverse wildlife including the one-horned rhinoceros',
        location: { lat: 26.1469, lng: 91.7398 },
        category: 'Nature',
        rating: 4.5,
        distance: 3.2
      },
      {
        id: 3,
        name: 'Umananda Island',
        description: 'Smallest river island in the world with a Shiva temple',
        location: { lat: 26.1884, lng: 91.7444 },
        category: 'Religious',
        rating: 4.6,
        distance: 4.1
      }
    ];

    res.status(200).json({
      success: true,
      data: {
        places: famousPlaces,
        count: famousPlaces.length
      }
    });

  } catch (error) {
    console.error('Famous places error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch famous places',
      error: error.message
    });
  }
});

// Get weather information (mock data)
router.get('/weather', verifyToken, async (req, res) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    // Mock weather data
    const weather = {
      location: 'Guwahati, Assam',
      temperature: 28,
      condition: 'Partly Cloudy',
      humidity: 75,
      windSpeed: 12,
      visibility: 8,
      forecast: [
        { day: 'Today', high: 30, low: 22, condition: 'Partly Cloudy' },
        { day: 'Tomorrow', high: 32, low: 24, condition: 'Sunny' },
        { day: 'Day After', high: 29, low: 23, condition: 'Light Rain' }
      ]
    };

    res.status(200).json({
      success: true,
      data: weather
    });

  } catch (error) {
    console.error('Weather error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather information',
      error: error.message
    });
  }
});

export { router as locationRoutes };

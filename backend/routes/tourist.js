import express from 'express';
import { 
  findTouristById, 
  updateTourist, 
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

// Get tourist dashboard data
router.get('/dashboard', verifyToken, async (req, res) => {
  try {
    const tourist = req.tourist;

    // Get recent journal entries
    const recentJournal = tourist.travelJournal
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 3);

    // Get active emergency alerts
    const activeAlerts = tourist.emergencyAlerts.filter(alert => !alert.resolved);

    res.status(200).json({
      success: true,
      data: {
        tourist: {
          id: tourist.id,
          name: tourist.name,
          email: tourist.email,
          phone: tourist.phone,
          nationality: tourist.nationality,
          currentLocation: tourist.currentLocation,
          safetyScore: tourist.safetyScore,
          isOnline: tourist.isOnline,
          lastSeen: tourist.lastSeen
        },
        recentJournal,
        activeAlerts: activeAlerts.length,
        preferences: tourist.preferences
      }
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data',
      error: error.message
    });
  }
});

// Update tourist location
router.put('/location', verifyToken, async (req, res) => {
  try {
    const { lat, lng, accuracy } = req.body;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coordinates'
      });
    }

    const updatedTourist = updateTourist(req.touristId, {
      currentLocation: {
        lat,
        lng,
        accuracy,
        timestamp: new Date()
      },
      lastSeen: new Date(),
      isOnline: true
    });

    res.status(200).json({
      success: true,
      message: 'Location updated successfully',
      data: {
        location: updatedTourist.currentLocation
      }
    });

  } catch (error) {
    console.error('Location update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update location',
      error: error.message
    });
  }
});

// Add travel journal entry
router.post('/journal', verifyToken, async (req, res) => {
  try {
    const { content, location } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Journal content is required'
      });
    }

    if (content.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Journal entry cannot exceed 1000 characters'
      });
    }

    const journalEntry = {
      date: new Date(),
      content: content.trim(),
      location: location || req.tourist.currentLocation
    };

    const updatedTourist = updateTourist(req.touristId, {
      travelJournal: [...req.tourist.travelJournal, journalEntry]
    });

    res.status(201).json({
      success: true,
      message: 'Journal entry added successfully',
      data: journalEntry
    });

  } catch (error) {
    console.error('Journal entry error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add journal entry',
      error: error.message
    });
  }
});

// Get travel journal entries
router.get('/journal', verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    const journal = req.tourist.travelJournal
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(startIndex, endIndex);

    const total = req.tourist.travelJournal.length;

    res.status(200).json({
      success: true,
      data: {
        journal,
        pagination: {
          current: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get journal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch journal entries',
      error: error.message
    });
  }
});

// Update safety score
router.put('/safety-score', verifyToken, async (req, res) => {
  try {
    const { score } = req.body;

    if (typeof score !== 'number' || score < 0 || score > 100) {
      return res.status(400).json({
        success: false,
        message: 'Safety score must be a number between 0 and 100'
      });
    }

    const updatedTourist = updateTourist(req.touristId, { safetyScore: score });

    res.status(200).json({
      success: true,
      message: 'Safety score updated successfully',
      data: { safetyScore: updatedTourist.safetyScore }
    });

  } catch (error) {
    console.error('Safety score update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update safety score',
      error: error.message
    });
  }
});

// Get tourist statistics
router.get('/stats', verifyToken, async (req, res) => {
  try {
    const tourist = req.tourist;

    const stats = {
      totalJournalEntries: tourist.travelJournal.length,
      activeAlerts: tourist.emergencyAlerts.filter(alert => !alert.resolved).length,
      safetyScore: tourist.safetyScore,
      daysActive: Math.ceil((new Date() - new Date(tourist.createdAt)) / (1000 * 60 * 60 * 24)),
      isOnline: tourist.isOnline,
      lastSeen: tourist.lastSeen
    };

    res.status(200).json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message
    });
  }
});

export { router as touristRoutes };

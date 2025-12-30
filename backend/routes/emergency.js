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

// Create emergency alert
router.post('/alert', verifyToken, async (req, res) => {
  try {
    const { type, message, location } = req.body;

    if (!type || !message) {
      return res.status(400).json({
        success: false,
        message: 'Alert type and message are required'
      });
    }

    const alert = {
      id: Date.now(),
      type: type || 'general',
      message: message.trim(),
      location: location || req.tourist.currentLocation,
      timestamp: new Date(),
      resolved: false
    };

    const updatedTourist = updateTourist(req.touristId, {
      emergencyAlerts: [...req.tourist.emergencyAlerts, alert]
    });

    res.status(201).json({
      success: true,
      message: 'Emergency alert created successfully',
      data: alert
    });

  } catch (error) {
    console.error('Emergency alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create emergency alert',
      error: error.message
    });
  }
});

// Get emergency alerts
router.get('/alerts', verifyToken, async (req, res) => {
  try {
    const alerts = req.tourist.emergencyAlerts.sort((a, b) => 
      new Date(b.timestamp) - new Date(a.timestamp)
    );

    res.status(200).json({
      success: true,
      data: {
        alerts,
        activeCount: alerts.filter(alert => !alert.resolved).length
      }
    });

  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch emergency alerts',
      error: error.message
    });
  }
});

// Resolve emergency alert
router.put('/alert/:alertId/resolve', verifyToken, async (req, res) => {
  try {
    const { alertId } = req.params;

    const alertIndex = req.tourist.emergencyAlerts.findIndex(
      alert => alert.id === parseInt(alertId)
    );

    if (alertIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Emergency alert not found'
      });
    }

    const updatedAlerts = [...req.tourist.emergencyAlerts];
    updatedAlerts[alertIndex] = {
      ...updatedAlerts[alertIndex],
      resolved: true,
      resolvedAt: new Date()
    };

    const updatedTourist = updateTourist(req.touristId, {
      emergencyAlerts: updatedAlerts
    });

    res.status(200).json({
      success: true,
      message: 'Emergency alert resolved successfully',
      data: updatedAlerts[alertIndex]
    });

  } catch (error) {
    console.error('Resolve alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resolve emergency alert',
      error: error.message
    });
  }
});

// Get emergency contacts (mock data)
router.get('/contacts', verifyToken, async (req, res) => {
  try {
    // Mock emergency contacts data
    const emergencyContacts = [
      {
        id: 1,
        name: 'Police',
        phone: '100',
        category: 'Law Enforcement',
        description: 'Emergency police services'
      },
      {
        id: 2,
        name: 'Ambulance',
        phone: '108',
        category: 'Medical',
        description: 'Emergency medical services'
      },
      {
        id: 3,
        name: 'Fire Department',
        phone: '101',
        category: 'Fire',
        description: 'Fire and rescue services'
      },
      {
        id: 4,
        name: 'Tourist Helpline',
        phone: '1363',
        category: 'Tourism',
        description: '24/7 tourist assistance helpline'
      },
      {
        id: 5,
        name: 'Women Helpline',
        phone: '1091',
        category: 'Women Safety',
        description: 'Women emergency helpline'
      }
    ];

    res.status(200).json({
      success: true,
      data: {
        contacts: emergencyContacts,
        count: emergencyContacts.length
      }
    });

  } catch (error) {
    console.error('Emergency contacts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch emergency contacts',
      error: error.message
    });
  }
});

// Get cultural guide (mock data)
router.get('/cultural-guide', verifyToken, async (req, res) => {
  try {
    const { region = 'Assam' } = req.query;

    // Mock cultural guide data
    const culturalGuides = {
      'Assam': {
        greeting: 'Namaste',
        etiquette: 'Remove shoes before entering temples and homes. Dress modestly when visiting religious places.',
        dressCode: 'Light cotton clothing recommended. Women should avoid revealing clothing in rural areas.',
        customs: 'Offering prasad (religious offerings) is common. Respect local traditions and ask permission before photographing people.',
        language: 'Assamese is the primary language. Hindi and English are widely understood in tourist areas.',
        currency: 'Indian Rupee (INR). Digital payments widely accepted.',
        emergency: 'Dial 100 for police, 108 for ambulance, 1363 for tourist helpline.'
      },
      'Default': {
        greeting: 'Hello',
        etiquette: 'Be respectful of local customs and traditions.',
        dressCode: 'Dress modestly, especially when visiting religious sites.',
        customs: 'Always ask permission before taking photographs of local people.',
        language: 'English is widely understood in tourist areas.',
        currency: 'Local currency varies by region.',
        emergency: 'Dial local emergency numbers.'
      }
    };

    const guide = culturalGuides[region] || culturalGuides['Default'];

    res.status(200).json({
      success: true,
      data: {
        region,
        guide
      }
    });

  } catch (error) {
    console.error('Cultural guide error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cultural guide',
      error: error.message
    });
  }
});

export { router as emergencyRoutes };

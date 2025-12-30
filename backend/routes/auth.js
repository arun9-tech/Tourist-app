import express from 'express';
import validator from 'validator';
import { 
  createTourist, 
  findTouristByEmail, 
  findTouristById, 
  findTouristByPassport,
  updateTourist,
  hashPassword, 
  comparePassword, 
  generateToken, 
  verifyToken 
} from '../utils/dataStore.js';

const router = express.Router();

// Register new tourist
router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      nationality,
      passportNumber,
      emergencyContact
    } = req.body;

    // Validation
    if (!name || !email || !password || !phone || !nationality || !passportNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if tourist already exists
    const existingTourist = findTouristByEmail(email) || findTouristByPassport(passportNumber);

    if (existingTourist) {
      return res.status(400).json({
        success: false,
        message: 'Email or passport number already registered'
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create new tourist
    const tourist = createTourist({
      name,
      email,
      password: hashedPassword,
      phone,
      nationality,
      passportNumber,
      emergencyContact
    });

    // Generate token
    const token = generateToken(tourist.id);

    // Remove password from response
    const { password: _, ...touristWithoutPassword } = tourist;

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        tourist: touristWithoutPassword,
        token
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
});

// Login tourist
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find tourist by email
    const tourist = findTouristByEmail(email);

    if (!tourist) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isPasswordValid = await comparePassword(password, tourist.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Update last login
    updateTourist(tourist.id, { lastLogin: new Date() });

    // Generate token
    const token = generateToken(tourist.id);

    // Remove password from response
    const { password: _, ...touristWithoutPassword } = tourist;

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        tourist: touristWithoutPassword,
        token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
});

// Get current tourist profile (protected route)
router.get('/profile', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = verifyToken(token);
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

    // Remove password from response
    const { password: _, ...touristWithoutPassword } = tourist;

    res.status(200).json({
      success: true,
      data: touristWithoutPassword
    });

  } catch (error) {
    console.error('Profile error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
});

// Update tourist profile
router.put('/profile', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    const {
      name,
      phone,
      nationality,
      emergencyContact,
      preferences
    } = req.body;

    const tourist = findTouristById(decoded.id);

    if (!tourist) {
      return res.status(404).json({
        success: false,
        message: 'Tourist not found'
      });
    }

    // Update fields
    const updates = {};
    if (name) updates.name = name;
    if (phone) updates.phone = phone;
    if (nationality) updates.nationality = nationality;
    if (emergencyContact) updates.emergencyContact = emergencyContact;
    if (preferences) updates.preferences = { ...tourist.preferences, ...preferences };

    const updatedTourist = updateTourist(tourist.id, updates);

    // Remove password from response
    const { password: _, ...touristWithoutPassword } = updatedTourist;

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: touristWithoutPassword
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      message: 'Profile update failed',
      error: error.message
    });
  }
});

export { router as authRoutes };

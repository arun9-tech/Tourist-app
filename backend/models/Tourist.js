import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const touristSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^[+]?[\d\s-()]+$/, 'Please enter a valid phone number']
  },
  nationality: {
    type: String,
    required: [true, 'Nationality is required'],
    trim: true
  },
  passportNumber: {
    type: String,
    required: [true, 'Passport number is required'],
    unique: true,
    trim: true
  },
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  currentLocation: {
    lat: {
      type: Number,
      default: 26.1445, // Default: Guwahati
      min: -90,
      max: 90
    },
    lng: {
      type: Number,
      default: 91.7362, // Default: Guwahati
      min: -180,
      max: 180
    },
    accuracy: Number,
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  safetyScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 85
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  lastSeen: {
    type: Date,
    default: Date.now
  },
  travelJournal: [{
    date: {
      type: Date,
      default: Date.now
    },
    content: {
      type: String,
      required: true,
      maxlength: [1000, 'Journal entry cannot exceed 1000 characters']
    },
    location: {
      lat: Number,
      lng: Number,
      placeName: String
    }
  }],
  emergencyAlerts: [{
    type: {
      type: String,
      enum: ['panic', 'medical', 'lost', 'other'],
      required: true
    },
    message: String,
    location: {
      lat: Number,
      lng: Number
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    resolved: {
      type: Boolean,
      default: false
    }
  }],
  preferences: {
    language: {
      type: String,
      default: 'en'
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      sms: {
        type: Boolean,
        default: false
      },
      push: {
        type: Boolean,
        default: true
      }
    }
  }
}, {
  timestamps: true
});

// Hash password before saving
touristSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
touristSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Update last seen when user comes online
touristSchema.methods.updateLastSeen = function() {
  this.lastSeen = new Date();
  this.isOnline = true;
  return this.save();
};

// Update location
touristSchema.methods.updateLocation = function(lat, lng, accuracy = null) {
  this.currentLocation = {
    lat,
    lng,
    accuracy,
    timestamp: new Date()
  };
  return this.save();
};

export const Tourist = mongoose.model('Tourist', touristSchema);

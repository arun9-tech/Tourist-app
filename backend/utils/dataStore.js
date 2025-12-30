// Simple in-memory data store for tourists
let tourists = [];
let nextId = 1;

// Helper functions for data management
export const createTourist = (touristData) => {
  const tourist = {
    id: nextId++,
    ...touristData,
    createdAt: new Date(),
    updatedAt: new Date(),
    isOnline: false,
    lastSeen: new Date(),
    safetyScore: 85,
    currentLocation: {
      lat: 26.1445, // Default: Guwahati
      lng: 91.7362,
      accuracy: null,
      timestamp: new Date()
    },
    travelJournal: [],
    emergencyAlerts: [],
    preferences: {
      language: 'en',
      notifications: {
        email: true,
        sms: false,
        push: true
      }
    }
  };
  tourists.push(tourist);
  return tourist;
};

export const findTouristByEmail = (email) => {
  return tourists.find(t => t.email === email);
};

export const findTouristById = (id) => {
  return tourists.find(t => t.id === parseInt(id));
};

export const findTouristByPassport = (passportNumber) => {
  return tourists.find(t => t.passportNumber === passportNumber);
};

export const updateTourist = (id, updates) => {
  const index = tourists.findIndex(t => t.id === parseInt(id));
  if (index !== -1) {
    tourists[index] = {
      ...tourists[index],
      ...updates,
      updatedAt: new Date()
    };
    return tourists[index];
  }
  return null;
};

export const deleteTourist = (id) => {
  const index = tourists.findIndex(t => t.id === parseInt(id));
  if (index !== -1) {
    return tourists.splice(index, 1)[0];
  }
  return null;
};

export const getAllTourists = () => {
  return tourists;
};

export const getNearbyTourists = (lat, lng, excludeId, radius = 5) => {
  return tourists.filter(t => {
    if (t.id === excludeId) return false; // Exclude self
    if (!t.isOnline) return false;
    
    const distance = calculateDistance(lat, lng, t.currentLocation.lat, t.currentLocation.lng);
    return distance <= radius;
  });
};

// Helper function to calculate distance
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Radius of Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Password hashing (simple for demo - use bcrypt in production)
export const hashPassword = async (password) => {
  // Simple hash for demo - in production use bcrypt
  return password + '_hashed';
};

export const comparePassword = async (password, hashedPassword) => {
  return password + '_hashed' === hashedPassword;
};

// JWT token generation (simple for demo)
export const generateToken = (id) => {
  // Simple token - in production use jsonwebtoken
  return Buffer.from(`token_${id}_${Date.now()}`).toString('base64');
};

export const verifyToken = (token) => {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const parts = decoded.split('_');
    if (parts[0] === 'token' && parts[1]) {
      return { id: parseInt(parts[1]) };
    }
    return null;
  } catch {
    return null;
  }
};

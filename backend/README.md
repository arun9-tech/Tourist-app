# Tourist App Backend

A comprehensive backend API for the Smart Tourist App built with Node.js, Express, and MongoDB.

## Features

- 🔐 **Authentication** - User registration and login with JWT
- 👤 **Tourist Management** - Profile management and dashboard data
- 📍 **Location Tracking** - Real-time location updates and nearby services
- 🚨 **Emergency Services** - Emergency alerts, contacts, and cultural guide
- 📝 **Travel Journal** - Personal travel diary with location tagging
- 🌤️ **Weather Information** - Weather data and forecasts
- 🛡️ **Security** - Rate limiting, CORS, helmet protection

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new tourist
- `POST /api/auth/login` - Login tourist
- `GET /api/auth/profile` - Get tourist profile
- `PUT /api/auth/profile` - Update tourist profile

### Tourist Management
- `GET /api/tourist/dashboard` - Get dashboard data
- `PUT /api/tourist/location` - Update tourist location
- `POST /api/tourist/journal` - Add journal entry
- `GET /api/tourist/journal` - Get journal entries
- `PUT /api/tourist/safety-score` - Update safety score
- `GET /api/tourist/stats` - Get tourist statistics

### Location Services
- `GET /api/location/nearby-tourists` - Find nearby tourists
- `GET /api/location/famous-places` - Get famous places nearby
- `GET /api/location/weather` - Get weather information

### Emergency Services
- `POST /api/emergency/alert` - Create emergency alert
- `GET /api/emergency/alerts` - Get emergency alerts
- `PUT /api/emergency/alerts/:alertId/resolve` - Resolve emergency alert
- `GET /api/emergency/contacts` - Get emergency contacts
- `GET /api/emergency/cultural-guide` - Get cultural guide

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Start the server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## Environment Variables

```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5174
MONGODB_URI=mongodb://localhost:27017/tourist-app
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
```

## Database Schema

### Tourist Model
- Personal information (name, email, phone, nationality)
- Location tracking (lat, lng, accuracy, timestamp)
- Safety score and online status
- Travel journal entries
- Emergency alerts
- User preferences

## Security Features

- JWT authentication
- Password hashing with bcryptjs
- Rate limiting
- CORS protection
- Helmet security headers
- Input validation

## Testing

```bash
# Health check
curl http://localhost:5000/api/health

# Register new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"123456","phone":"+1234567890","nationality":"US","passportNumber":"AB1234567"}'
```

## Deployment

The backend is ready for deployment on platforms like:
- Heroku
- Vercel
- DigitalOcean
- AWS

Make sure to set the environment variables in your deployment environment.

# Event Management Backend

Simple Node.js + Express + MongoDB backend for the Event Management App.

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Create .env file
Copy `env.example` to `.env` and update:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/event-management
JWT_SECRET=your-secret-key
NODE_ENV=development
```

### 3. Start MongoDB
Make sure MongoDB is running on your system.

### 4. Start the Server
```bash
npm run dev
```

### 5. Add Sample Data (Optional)
```bash
node sample-data.js
```

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/events` - List events
- `POST /api/events` - Create event (admin only)

## Default Admin User
- Email: admin@events.com
- Password: admin123

That's it! Simple and ready to use. 🚀 
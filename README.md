# EventHub - Full-Stack Event Management App

A modern, responsive event management application built with React, Node.js, Express, and MongoDB. Users can discover events, RSVP, leave feedback, while admins can create and manage events.

## 🚀 Features

### Core Functionality
- **Event Management**: Create, edit, delete, and browse events
- **User Authentication**: JWT-based authentication with role-based access
- **RSVP System**: Users can RSVP to events and manage attendance
- **Feedback System**: Rate and comment on events
- **Responsive Design**: Mobile-first design using Tailwind CSS
- **Real-time Updates**: Live updates for event status and RSVPs

### User Features
- Browse and search events with filters
- RSVP to events
- Leave feedback and ratings
- View event details and attendee lists
- Manage profile and preferences

### Admin Features
- Create and manage events
- Monitor event statistics
- Manage user RSVPs
- View feedback and analytics

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **React Hot Toast** - Toast notifications
- **Lucide React** - Beautiful icons
- **Date-fns** - Date manipulation utilities

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - JSON Web Token authentication
- **Bcryptjs** - Password hashing
- **Express Validator** - Input validation
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
Qlith/
├── backend/                 # Node.js + Express backend
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API endpoints
│   ├── middleware/         # Authentication & validation
│   ├── server.js           # Main server file
│   └── package.json        # Backend dependencies
├── frontend/               # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── services/       # API services
│   │   └── App.jsx         # Main app component
│   ├── package.json        # Frontend dependencies
│   └── vite.config.js      # Vite configuration
└── README.md               # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Qlith
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp env.example .env

# Edit .env with your configuration
# MONGODB_URI=mongodb://localhost:27017/event-management
# JWT_SECRET=your-secret-key
# PORT=5000

# Start development server
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 4. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/event-management
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=development
```

#### Frontend (vite.config.js)
```javascript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
    },
  },
}
```

### Database Setup
1. Install MongoDB locally or use MongoDB Atlas
2. Create a database named `event-management`
3. Update `MONGODB_URI` in your `.env` file

## 👥 Default Users

### Admin Account
- **Email**: admin@events.com
- **Password**: admin123
- **Role**: Admin

### Regular User
- Create a new account through the signup page
- Default role: User

## 📱 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Events
- `GET /api/events` - List all events
- `GET /api/events/:id` - Get event details
- `POST /api/events` - Create event (admin only)
- `PUT /api/events/:id` - Update event (admin only)
- `DELETE /api/events/:id` - Delete event (admin only)

### RSVP & Feedback
- `POST /api/events/:id/rsvp` - RSVP to event
- `DELETE /api/events/:id/rsvp` - Cancel RSVP
- `POST /api/events/:id/feedback` - Submit feedback
- `GET /api/events/:id/feedback` - Get event feedback

## 🎨 UI Components

### Responsive Design
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Flexible grid layouts
- Touch-friendly interactions

### Design System
- **Colors**: Primary (blue), Secondary (gray), Success (green), Danger (red)
- **Typography**: Inter font family
- **Spacing**: Consistent spacing scale
- **Shadows**: Subtle shadows for depth
- **Animations**: Smooth transitions and hover effects

## 🚀 Deployment

### Frontend (Netlify/Vercel)
```bash
cd frontend

# Build the application
npm run build

# Deploy the dist/ folder
```

### Backend (Render/Railway)
```bash
cd backend

# Set environment variables in your hosting platform
# Deploy using the platform's Git integration
```

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-production-jwt-secret
PORT=5000
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt with salt rounds
- **Input Validation**: Server-side validation using express-validator
- **CORS Protection**: Configurable cross-origin requests
- **Role-based Access**: Admin and user role separation
- **Secure Headers**: HTTP security headers

## 📊 Future Enhancements

### Planned Features
- **Payment Integration**: Stripe/Razorpay for paid events
- **Email Notifications**: RSVP confirmations and reminders
- **Image Upload**: Cloudinary/AWS S3 integration
- **Real-time Chat**: Event-specific chat rooms
- **Calendar Integration**: Google Calendar, Outlook sync
- **Mobile App**: React Native version

### Scalability Improvements
- **Caching**: Redis for session and data caching
- **Load Balancing**: Multiple server instances
- **Database Optimization**: Indexing and query optimization
- **CDN**: Content delivery network for static assets
- **Monitoring**: Application performance monitoring

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🐛 Troubleshooting

### Common Issues

#### Backend Won't Start
- Check if MongoDB is running
- Verify environment variables
- Check port availability

#### Frontend Build Errors
- Clear node_modules and reinstall
- Check Node.js version compatibility
- Verify all dependencies are installed

#### Database Connection Issues
- Verify MongoDB URI format
- Check network connectivity
- Ensure database exists and is accessible

### Performance Tips
- Use pagination for large event lists
- Implement lazy loading for images
- Add database indexes for frequent queries
- Use compression middleware

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Tailwind CSS** for the utility-first CSS framework
- **Lucide** for the beautiful icon set
- **Vite** for the fast build tool
- **Express.js** for the robust backend framework
- **MongoDB** for the flexible database solution

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Built with ❤️ using modern web technologies** 
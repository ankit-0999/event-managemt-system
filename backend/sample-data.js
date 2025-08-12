const mongoose = require('mongoose');
const User = require('./models/User');
const Event = require('./models/Event');
require('dotenv').config();

// Sample data
const sampleEvents = [
  {
    title: "Tech Meetup 2024",
    description: "Join us for an exciting tech meetup where we'll discuss the latest trends in web development, AI, and cloud computing.",
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    location: "Tech Hub, Downtown",
    category: "Technology",
    maxAttendees: 50,
    price: 0,
    image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&h=600&fit=crop",
    tags: ["Web Development", "AI", "Cloud"]
  },
  {
    title: "Business Networking Event",
    description: "Connect with industry leaders and entrepreneurs. Great opportunity for networking and business development.",
    date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    location: "Business Center, Midtown",
    category: "Business",
    maxAttendees: 100,
    price: 25,
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=600&fit=crop",
    tags: ["Networking", "Business", "Entrepreneurship"]
  },
  {
    title: "JavaScript Workshop",
    description: "Learn modern JavaScript techniques including ES6+, async/await, and best practices for building scalable applications.",
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    location: "Code Academy, Tech District",
    category: "Education",
    maxAttendees: 30,
    price: 0,
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=600&fit=crop",
    tags: ["JavaScript", "Programming", "Workshop"]
  },
  {
    title: "Summer Music Festival",
    description: "A day filled with live music, food, and fun activities for the whole family.",
    date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
    location: "Central Park",
    category: "Entertainment",
    maxAttendees: 500,
    price: 15,
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=600&fit=crop",
    tags: ["Music", "Festival", "Family"]
  },
  {
    title: "React Development Bootcamp",
    description: "Intensive 2-day bootcamp covering React fundamentals, hooks, state management, and modern development practices.",
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    location: "Digital Innovation Center",
    category: "Technology",
    maxAttendees: 25,
    price: 99,
    image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=600&fit=crop",
    tags: ["React", "Frontend", "Bootcamp"]
  },
  {
    title: "Startup Pitch Competition",
    description: "Watch innovative startups pitch their ideas to investors. Great learning opportunity for entrepreneurs.",
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    location: "Innovation Hub",
    category: "Business",
    maxAttendees: 150,
    price: 0,
    image: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=600&fit=crop",
    tags: ["Startup", "Pitch", "Investment"]
  }
];

async function createSampleData() {
  try {
    // Set JWT secret if not provided
    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = 'your-super-secret-jwt-key-change-this-in-production';
    }

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/event-management');
    console.log('Connected to MongoDB');

    // Find or create admin user
    let adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      adminUser = new User({
        name: 'Admin User',
        email: 'admin@events.com',
        password: 'admin123',
        role: 'admin'
      });
      await adminUser.save();
      console.log('Admin user created');
    }

    // Create sample events
    for (const eventData of sampleEvents) {
      const event = new Event({
        ...eventData,
        organizer: adminUser._id
      });
      await event.save();
      console.log(`Event created: ${event.title}`);
    }

    console.log('Sample data created successfully!');
    console.log('\nDemo Credentials:');
    console.log('Admin: admin@events.com / admin123');
    console.log('Regular User: Create a new account through signup');
    process.exit(0);
  } catch (error) {
    console.error('Error creating sample data:', error);
    process.exit(1);
  }
}

createSampleData(); 
const express = require('express');
const Event = require('../models/Event');
const RSVP = require('../models/RSVP');
const Feedback = require('../models/Feedback');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateEvent, validateRSVP, validateFeedback } = require('../middleware/validation');

const router = express.Router();

// Get all events (public)
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search, upcoming } = req.query;
    
    let query = { isActive: true };
    
    // Filter by category
    if (category) {
      query.category = category;
    }
    
    // Search in title and description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Filter upcoming events
    if (upcoming === 'true') {
      query.date = { $gte: new Date() };
    }
    
    const events = await Event.find(query)
      .populate('organizer', 'name')
      .sort({ date: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    const total = await Event.countDocuments(query);
    
    res.json({
      events,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Error fetching events' });
  }
});

// Get single event (public)
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name email')
      .populate({
        path: 'feedback',
        populate: {
          path: 'user',
          select: 'name avatar'
        }
      });
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    // Get RSVP count
    const rsvpCount = await RSVP.countDocuments({ 
      event: req.params.id, 
      status: 'confirmed' 
    });
    
    res.json({
      event: {
        ...event.toObject(),
        rsvpCount
      }
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ message: 'Error fetching event' });
  }
});

// Create event (admin only)
router.post('/', authenticateToken, requireAdmin, validateEvent, async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      organizer: req.user._id
    };
    
    const event = new Event(eventData);
    await event.save();
    
    const populatedEvent = await Event.findById(event._id)
      .populate('organizer', 'name');
    
    res.status(201).json({
      message: 'Event created successfully',
      event: populatedEvent
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Error creating event' });
  }
});

// Update event (admin only)
router.put('/:id', authenticateToken, requireAdmin, validateEvent, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('organizer', 'name');
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    res.json({
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Error updating event' });
  }
});

// Delete event (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    // Delete related RSVPs and feedback
    await RSVP.deleteMany({ event: req.params.id });
    await Feedback.deleteMany({ event: req.params.id });
    
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ message: 'Error deleting event' });
  }
});

// RSVP for an event
router.post('/:id/rsvp', authenticateToken, validateRSVP, async (req, res) => {
  try {
    const eventId = req.params.id;
    const userId = req.user._id;
    
    // Check if event exists and is active
    const event = await Event.findById(eventId);
    if (!event || !event.isActive) {
      return res.status(404).json({ message: 'Event not found or inactive' });
    }
    
    // Check if event is full
    if (event.maxAttendees > 0 && event.currentAttendees >= event.maxAttendees) {
      return res.status(400).json({ message: 'Event is full' });
    }
    
    // Check if event is in the past
    if (event.date < new Date()) {
      return res.status(400).json({ message: 'Cannot RSVP for past events' });
    }
    
    // Create or update RSVP
    const rsvp = await RSVP.findOneAndUpdate(
      { user: userId, event: eventId },
      { 
        user: userId, 
        event: eventId,
        status: req.body.status || 'confirmed',
        notes: req.body.notes
      },
      { upsert: true, new: true }
    );
    
    res.json({
      message: 'RSVP updated successfully',
      rsvp
    });
  } catch (error) {
    console.error('RSVP error:', error);
    res.status(500).json({ message: 'Error processing RSVP' });
  }
});

// Get user's RSVP for an event
router.get('/:id/rsvp', authenticateToken, async (req, res) => {
  try {
    const rsvp = await RSVP.findOne({
      user: req.user._id,
      event: req.params.id
    });
    
    res.json({ rsvp });
  } catch (error) {
    console.error('Get RSVP error:', error);
    res.status(500).json({ message: 'Error fetching RSVP' });
  }
});

// Cancel RSVP
router.delete('/:id/rsvp', authenticateToken, async (req, res) => {
  try {
    const rsvp = await RSVP.findOneAndDelete({
      user: req.user._id,
      event: req.params.id
    });
    
    if (!rsvp) {
      return res.status(404).json({ message: 'RSVP not found' });
    }
    
    res.json({ message: 'RSVP cancelled successfully' });
  } catch (error) {
    console.error('Cancel RSVP error:', error);
    res.status(500).json({ message: 'Error cancelling RSVP' });
  }
});

// Submit feedback for an event
router.post('/:id/feedback', authenticateToken, validateFeedback, async (req, res) => {
  try {
    const eventId = req.params.id;
    const userId = req.user._id;
    
    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    // Check if user has attended the event (optional validation)
    const rsvp = await RSVP.findOne({ user: userId, event: eventId });
    if (!rsvp || rsvp.status !== 'confirmed') {
      return res.status(400).json({ message: 'You must RSVP to leave feedback' });
    }
    
    // Create or update feedback
    const feedback = await Feedback.findOneAndUpdate(
      { user: userId, event: eventId },
      {
        user: userId,
        event: eventId,
        rating: req.body.rating,
        comment: req.body.comment,
        isAnonymous: req.body.isAnonymous || false
      },
      { upsert: true, new: true }
    ).populate('user', 'name avatar');
    
    res.json({
      message: 'Feedback submitted successfully',
      feedback
    });
  } catch (error) {
    console.error('Feedback error:', error);
    res.status(500).json({ message: 'Error submitting feedback' });
  }
});

// Get feedback for an event
router.get('/:id/feedback', async (req, res) => {
  try {
    const feedback = await Feedback.find({ event: req.params.id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });
    
    res.json({ feedback });
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ message: 'Error fetching feedback' });
  }
});

// Get user's events (for admin dashboard)
router.get('/user/events', authenticateToken, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'admin') {
      // Admin can see all events
      query = {};
    } else {
      // Regular users see only their RSVP events
      const rsvpEvents = await RSVP.find({ user: req.user._id })
        .distinct('event');
      query = { _id: { $in: rsvpEvents } };
    }
    
    const events = await Event.find(query)
      .populate('organizer', 'name')
      .sort({ date: 1 });
    
    res.json({ events });
  } catch (error) {
    console.error('Get user events error:', error);
    res.status(500).json({ message: 'Error fetching user events' });
  }
});

module.exports = router; 
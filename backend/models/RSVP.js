const mongoose = require('mongoose');

const rsvpSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  status: {
    type: String,
    enum: ['confirmed', 'pending', 'cancelled'],
    default: 'confirmed'
  },
  attended: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Ensure one RSVP per user per event
rsvpSchema.index({ user: 1, event: 1 }, { unique: true });

// Update event attendee count when RSVP is created/updated
rsvpSchema.pre('save', async function(next) {
  try {
    const Event = mongoose.model('Event');
    const event = await Event.findById(this.event);
    
    if (event) {
      // Count confirmed RSVPs
      const confirmedCount = await mongoose.model('RSVP').countDocuments({
        event: this.event,
        status: 'confirmed'
      });
      
      event.currentAttendees = confirmedCount;
      await event.save();
    }
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model('RSVP', rsvpSchema); 
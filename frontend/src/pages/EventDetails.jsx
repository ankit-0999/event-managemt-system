import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useEvents } from '../contexts/EventContext'
import { useAuth } from '../contexts/AuthContext'
import { Calendar, MapPin, Users, User, Star, MessageCircle, ThumbsUp } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

const EventDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentEvent, fetchEvent, rsvpToEvent, cancelRSVP, submitFeedback } = useEvents()
  const { isAuthenticated, user } = useAuth()
  
  const [loading, setLoading] = useState(true)
  const [rsvpStatus, setRsvpStatus] = useState(null)
  const [showFeedbackForm, setShowFeedbackForm] = useState(false)
  const [feedbackForm, setFeedbackForm] = useState({
    rating: 5,
    comment: '',
    isAnonymous: false
  })

  useEffect(() => {
    loadEvent()
  }, [id])

  const loadEvent = async () => {
    try {
      setLoading(true)
      await fetchEvent(id)
    } catch (error) {
      toast.error('Failed to load event')
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  const handleRSVP = async (status = 'confirmed') => {
    if (!isAuthenticated) {
      toast.error('Please login to RSVP')
      return
    }

    try {
      const result = await rsvpToEvent(id, status)
      if (result.success) {
        setRsvpStatus(result.rsvp.status)
        toast.success(`RSVP ${status === 'confirmed' ? 'confirmed' : 'updated'} successfully!`)
      } else {
        toast.error(result.message)
      }
    } catch (error) {
      toast.error('Failed to RSVP')
    }
  }

  const handleCancelRSVP = async () => {
    try {
      const result = await cancelRSVP(id)
      if (result.success) {
        setRsvpStatus(null)
        toast.success('RSVP cancelled successfully!')
      } else {
        toast.error(result.message)
      }
    } catch (error) {
      toast.error('Failed to cancel RSVP')
    }
  }

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault()
    
    if (!feedbackForm.comment.trim()) {
      toast.error('Please enter a comment')
      return
    }

    try {
      const result = await submitFeedback(
        id, 
        feedbackForm.rating, 
        feedbackForm.comment, 
        feedbackForm.isAnonymous
      )
      
      if (result.success) {
        toast.success('Feedback submitted successfully!')
        setShowFeedbackForm(false)
        setFeedbackForm({ rating: 5, comment: '', isAnonymous: false })
      } else {
        toast.error(result.message)
      }
    } catch (error) {
      toast.error('Failed to submit feedback')
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return format(date, 'EEEE, MMMM dd, yyyy')
  }

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    return format(date, 'h:mm a')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!currentEvent) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Event not found</h2>
        <button onClick={() => navigate('/')} className="btn-primary">
          Back to Events
        </button>
      </div>
    )
  }

  const isUpcoming = new Date(currentEvent.date) > new Date()
  const isFull = currentEvent.maxAttendees > 0 && currentEvent.currentAttendees >= currentEvent.maxAttendees
  const canRSVP = isUpcoming && !isFull

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/')}
          className="text-primary-600 hover:text-primary-700 font-medium"
        >
          ← Back to Events
        </button>
      </div>

      {/* Event Header */}
      <div className="card mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Event Image */}
          <div>
            {currentEvent.image ? (
              <img
                src={currentEvent.image}
                alt={currentEvent.title}
                className="w-full h-64 lg:h-80 object-cover rounded-lg"
              />
            ) : (
              <div className="w-full h-64 lg:h-80 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center">
                <Calendar className="h-24 w-24 text-primary-400" />
              </div>
            )}
          </div>

          {/* Event Info */}
          <div className="space-y-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {currentEvent.title}
              </h1>
              <p className="text-gray-600 text-lg">
                {currentEvent.description}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center text-gray-700">
                <Calendar className="h-5 w-5 mr-3 text-primary-600" />
                <span>{formatDate(currentEvent.date)} at {formatTime(currentEvent.date)}</span>
              </div>
              
              <div className="flex items-center text-gray-700">
                <MapPin className="h-5 w-5 mr-3 text-primary-600" />
                <span>{currentEvent.location}</span>
              </div>
              
              <div className="flex items-center text-gray-700">
                <User className="h-5 w-5 mr-3 text-primary-600" />
                <span>Organized by {currentEvent.organizer?.name}</span>
              </div>
              
              <div className="flex items-center text-gray-700">
                <Users className="h-5 w-5 mr-3 text-primary-600" />
                <span>
                  {currentEvent.currentAttendees} attending
                  {currentEvent.maxAttendees > 0 && ` / ${currentEvent.maxAttendees} max`}
                </span>
              </div>
            </div>

            {/* Status Badges */}
            <div className="flex flex-wrap gap-2">
              <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm">
                {currentEvent.category}
              </span>
              {!isUpcoming && (
                <span className="bg-gray-500 text-white px-3 py-1 rounded-full text-sm">
                  Past Event
                </span>
              )}
              {isFull && (
                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm">
                  Full
                </span>
              )}
              {currentEvent.price > 0 && (
                <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm">
                  ${currentEvent.price}
                </span>
              )}
            </div>

            {/* RSVP Section */}
            {isAuthenticated && (
              <div className="pt-4">
                {rsvpStatus ? (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-600">
                      Your RSVP: <span className="font-medium text-green-600">Confirmed</span>
                    </p>
                    <button
                      onClick={handleCancelRSVP}
                      className="btn-danger"
                    >
                      Cancel RSVP
                    </button>
                  </div>
                ) : canRSVP ? (
                  <button
                    onClick={() => handleRSVP('confirmed')}
                    className="btn-primary w-full"
                  >
                    RSVP to Event
                  </button>
                ) : (
                  <p className="text-sm text-gray-500">
                    {!isUpcoming ? 'This event has already passed' : 'This event is full'}
                  </p>
                )}
              </div>
            )}

            {!isAuthenticated && (
              <div className="pt-4">
                <p className="text-sm text-gray-600 mb-3">
                  Please login to RSVP to this event
                </p>
                <button
                  onClick={() => navigate('/login', { state: { from: { pathname: `/events/${id}` } } })}
                  className="btn-primary w-full"
                >
                  Login to RSVP
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Feedback Section */}
      <div className="card mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <MessageCircle className="h-6 w-6 mr-2 text-primary-600" />
            Event Feedback
          </h2>
          
          {isAuthenticated && rsvpStatus === 'confirmed' && (
            <button
              onClick={() => setShowFeedbackForm(!showFeedbackForm)}
              className="btn-secondary"
            >
              {showFeedbackForm ? 'Cancel' : 'Leave Feedback'}
            </button>
          )}
        </div>

        {/* Feedback Form */}
        {showFeedbackForm && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating
                </label>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFeedbackForm({ ...feedbackForm, rating: star })}
                      className="text-2xl hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`h-8 w-8 ${
                          star <= feedbackForm.rating
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comment
                </label>
                <textarea
                  value={feedbackForm.comment}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, comment: e.target.value })}
                  className="input-field"
                  rows="3"
                  placeholder="Share your experience..."
                  maxLength="500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {feedbackForm.comment.length}/500 characters
                </p>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="anonymous"
                  checked={feedbackForm.isAnonymous}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, isAnonymous: e.target.checked })}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="anonymous" className="ml-2 text-sm text-gray-700">
                  Submit anonymously
                </label>
              </div>

              <div className="flex space-x-3">
                <button type="submit" className="btn-primary">
                  Submit Feedback
                </button>
                <button
                  type="button"
                  onClick={() => setShowFeedbackForm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Feedback List */}
        <div className="space-y-4">
          {currentEvent.feedback && currentEvent.feedback.length > 0 ? (
            currentEvent.feedback.map((feedback) => (
              <div key={feedback._id} className="border-b border-gray-200 pb-4 last:border-b-0">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="h-4 w-4 text-primary-600" />
                    </div>
                    <span className="font-medium text-gray-900">
                      {feedback.isAnonymous ? 'Anonymous User' : feedback.user?.name}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < feedback.rating
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-gray-700">{feedback.comment}</p>
                <p className="text-xs text-gray-500 mt-2">
                  {format(new Date(feedback.createdAt), 'MMM dd, yyyy')}
                </p>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-8">
              No feedback yet. Be the first to share your experience!
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default EventDetails 
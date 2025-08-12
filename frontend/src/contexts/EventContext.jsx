import React, { createContext, useContext, useState } from 'react'
import { api } from '../services/api'

const EventContext = createContext()

export const useEvents = () => {
  const context = useContext(EventContext)
  if (!context) {
    throw new Error('useEvents must be used within an EventProvider')
  }
  return context
}

export const EventProvider = ({ children }) => {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(false)
  const [currentEvent, setCurrentEvent] = useState(null)

  const fetchEvents = async (params = {}) => {
    setLoading(true)
    try {
      const response = await api.get('/events', { params })
      setEvents(response.data.events)
      return response.data
    } catch (error) {
      console.error('Error fetching events:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const fetchEvent = async (id) => {
    try {
      const response = await api.get(`/events/${id}`)
      setCurrentEvent(response.data.event)
      return response.data.event
    } catch (error) {
      console.error('Error fetching event:', error)
      throw error
    }
  }

  const createEvent = async (eventData) => {
    try {
      const response = await api.post('/events', eventData)
      setEvents(prev => [response.data.event, ...prev])
      return { success: true, event: response.data.event }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to create event' 
      }
    }
  }

  const updateEvent = async (id, eventData) => {
    try {
      const response = await api.put(`/events/${id}`, eventData)
      setEvents(prev => prev.map(event => 
        event._id === id ? response.data.event : event
      ))
      if (currentEvent?._id === id) {
        setCurrentEvent(response.data.event)
      }
      return { success: true, event: response.data.event }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to update event' 
      }
    }
  }

  const deleteEvent = async (id) => {
    try {
      await api.delete(`/events/${id}`)
      setEvents(prev => prev.filter(event => event._id !== id))
      if (currentEvent?._id === id) {
        setCurrentEvent(null)
      }
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to delete event' 
      }
    }
  }

  const rsvpToEvent = async (eventId, status = 'confirmed', notes = '') => {
    try {
      const response = await api.post(`/events/${eventId}/rsvp`, { status, notes })
      // Update current event if it's the one being RSVP'd to
      if (currentEvent?._id === eventId) {
        setCurrentEvent(prev => ({
          ...prev,
          currentAttendees: response.data.rsvp.status === 'confirmed' 
            ? prev.currentAttendees + 1 
            : prev.currentAttendees
        }))
      }
      return { success: true, rsvp: response.data.rsvp }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to RSVP' 
      }
    }
  }

  const cancelRSVP = async (eventId) => {
    try {
      await api.delete(`/events/${eventId}/rsvp`)
      // Update current event if it's the one being cancelled
      if (currentEvent?._id === eventId) {
        setCurrentEvent(prev => ({
          ...prev,
          currentAttendees: Math.max(0, prev.currentAttendees - 1)
        }))
      }
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to cancel RSVP' 
      }
    }
  }

  const submitFeedback = async (eventId, rating, comment, isAnonymous = false) => {
    try {
      const response = await api.post(`/events/${eventId}/feedback`, {
        rating,
        comment,
        isAnonymous
      })
      // Update current event with new feedback
      if (currentEvent?._id === eventId) {
        setCurrentEvent(prev => ({
          ...prev,
          feedback: [...(prev.feedback || []), response.data.feedback]
        }))
      }
      return { success: true, feedback: response.data.feedback }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to submit feedback' 
      }
    }
  }

  const fetchFeedback = async (eventId) => {
    try {
      const response = await api.get(`/events/${eventId}/feedback`)
      return response.data.feedback
    } catch (error) {
      console.error('Error fetching feedback:', error)
      throw error
    }
  }

  const clearCurrentEvent = () => {
    setCurrentEvent(null)
  }

  const value = {
    events,
    loading,
    currentEvent,
    fetchEvents,
    fetchEvent,
    createEvent,
    updateEvent,
    deleteEvent,
    rsvpToEvent,
    cancelRSVP,
    submitFeedback,
    fetchFeedback,
    clearCurrentEvent
  }

  return (
    <EventContext.Provider value={value}>
      {children}
    </EventContext.Provider>
  )
} 
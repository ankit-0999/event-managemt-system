import React, { useState, useEffect } from 'react'
import { useEvents } from '../contexts/EventContext'
import { useAuth } from '../contexts/AuthContext'
import EventCard from '../components/EventCard'
import { Search, Filter, Calendar, MapPin, Plus, X } from 'lucide-react'
import toast from 'react-hot-toast'

const Home = () => {
  const { events, loading, fetchEvents, createEvent } = useEvents()
  const { isAuthenticated, isAdmin } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [showUpcoming, setShowUpcoming] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    category: 'Technology',
    maxAttendees: '',
    price: '',
    image: ''
  })

  const categories = [
    'Technology', 'Business', 'Education', 'Entertainment', 'Sports', 'Other'
  ]

  useEffect(() => {
    loadEvents()
  }, [searchTerm, selectedCategory, showUpcoming, currentPage])

  const loadEvents = async () => {
    try {
      const params = {
        page: currentPage,
        limit: 12,
        upcoming: showUpcoming,
        ...(searchTerm && { search: searchTerm }),
        ...(selectedCategory && { category: selectedCategory })
      }
      
      await fetchEvents(params)
    } catch (error) {
      toast.error('Failed to load events')
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setCurrentPage(1)
  }

  const handleCategoryChange = (category) => {
    setSelectedCategory(category === selectedCategory ? '' : category)
    setCurrentPage(1)
  }

  const handleUpcomingToggle = () => {
    setShowUpcoming(!showUpcoming)
    setCurrentPage(1)
  }

  const resetFilters = () => {
    setSearchTerm('')
    setSelectedCategory('')
    setShowUpcoming(true)
    setCurrentPage(1)
  }

  const handleCreateEvent = async (e) => {
    e.preventDefault()
    
    if (!eventForm.title || !eventForm.description || !eventForm.date || !eventForm.location) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      const eventData = {
        ...eventForm,
        date: new Date(`${eventForm.date}T${eventForm.time}`).toISOString(),
        maxAttendees: eventForm.maxAttendees ? parseInt(eventForm.maxAttendees) : 0,
        price: eventForm.price ? parseFloat(eventForm.price) : 0
      }

      delete eventData.time

      const result = await createEvent(eventData)
      if (result.success) {
        toast.success('Event created successfully!')
        setShowCreateForm(false)
        setEventForm({
          title: '',
          description: '',
          date: '',
          time: '',
          location: '',
          category: 'Technology',
          maxAttendees: '',
          price: '',
          image: ''
        })
        loadEvents() // Refresh the events list
      } else {
        toast.error(result.message)
      }
    } catch (error) {
      toast.error('Failed to create event')
    }
  }

  const resetEventForm = () => {
    setEventForm({
      title: '',
      description: '',
      date: '',
      time: '',
      location: '',
      category: 'Technology',
      maxAttendees: '',
      price: '',
      image: ''
    })
    setShowCreateForm(false)
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Discover Amazing Events
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Find and join the best events in your area. From tech meetups to business conferences, 
          there's something for everyone.
        </p>
        
        {/* Create Event Button for Admins */}
        {isAdmin && (
          <div className="mt-6">
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-primary flex items-center space-x-2 mx-auto"
            >
              <Plus className="h-5 w-5" />
              <span>Create New Event</span>
            </button>
          </div>
        )}
      </div>

      {/* Create Event Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  Create New Event
                </h3>
                <button
                  onClick={resetEventForm}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={eventForm.title}
                      onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                      className="input-field"
                      placeholder="Event title"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      value={eventForm.category}
                      onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                      className="input-field"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={eventForm.description}
                    onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                    className="input-field"
                    rows="3"
                    placeholder="Event description"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date *
                    </label>
                    <input
                      type="date"
                      value={eventForm.date}
                      onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Time *
                    </label>
                    <input
                      type="time"
                      value={eventForm.time}
                      onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location *
                    </label>
                    <input
                      type="text"
                      value={eventForm.location}
                      onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                      className="input-field"
                      placeholder="Event location"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Max Attendees
                    </label>
                    <input
                      type="number"
                      value={eventForm.maxAttendees}
                      onChange={(e) => setEventForm({ ...eventForm, maxAttendees: e.target.value })}
                      className="input-field"
                      placeholder="0 for unlimited"
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      value={eventForm.price}
                      onChange={(e) => setEventForm({ ...eventForm, price: e.target.value })}
                      className="input-field"
                      placeholder="0 for free"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Image URL
                    </label>
                    <input
                      type="url"
                      value={eventForm.image}
                      onChange={(e) => setEventForm({ ...eventForm, image: e.target.value })}
                      className="input-field"
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={resetEventForm}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Create Event
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="mb-8">
        <div className="card">
          <form onSubmit={handleSearch} className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>

            {/* Filters Row */}
            <div className="flex flex-wrap items-center gap-4">
              {/* Category Filter */}
              <div className="flex items-center space-x-2">
                <Filter className="h-5 w-5 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Category:</span>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategoryChange(category)}
                      className={`px-3 py-1 text-xs rounded-full transition-colors ${
                        selectedCategory === category
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {/* Upcoming Toggle */}
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Show:</span>
                <button
                  type="button"
                  onClick={handleUpcomingToggle}
                  className={`px-3 py-1 text-xs rounded-full transition-colors ${
                    showUpcoming
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {showUpcoming ? 'Upcoming' : 'All'}
                </button>
              </div>

              {/* Reset Button */}
              {(searchTerm || selectedCategory || !showUpcoming) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-sm text-primary-600 hover:text-primary-700 underline"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : events.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>

          {/* Pagination */}
          <div className="mt-8 flex justify-center">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              <span className="px-3 py-2 text-sm font-medium text-gray-700">
                Page {currentPage}
              </span>
              
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={events.length < 12}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || selectedCategory || !showUpcoming
              ? 'Try adjusting your search criteria or filters.'
              : 'Check back later for new events!'}
          </p>
          {(searchTerm || selectedCategory || !showUpcoming) && (
            <button
              onClick={resetFilters}
              className="btn-primary"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Call to Action */}
      {isAuthenticated && !isAdmin && (
        <div className="mt-16 text-center">
          <div className="card max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Ready to create your own event?
            </h2>
            <p className="text-gray-600 mb-6">
              Join our community of event organizers and start sharing amazing experiences.
            </p>
            <button className="btn-primary">
              Create Event
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Home 
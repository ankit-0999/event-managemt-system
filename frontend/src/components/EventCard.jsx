import React from 'react'
import { Link } from 'react-router-dom'
import { Calendar, MapPin, Users, Clock } from 'lucide-react'
import { format } from 'date-fns'

const EventCard = ({ event }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return format(date, 'MMM dd, yyyy')
  }

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    return format(date, 'h:mm a')
  }

  const isUpcoming = new Date(event.date) > new Date()
  const isFull = event.maxAttendees > 0 && event.currentAttendees >= event.maxAttendees

  return (
    <div className="card-hover group">
      <div className="relative">
        {event.image ? (
          <img
            src={event.image}
            alt={event.title}
            className="w-full h-48 object-cover rounded-lg mb-4 group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-48 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg mb-4 flex items-center justify-center">
            <Calendar className="h-16 w-16 text-primary-400" />
          </div>
        )}
        
        {/* Status badges */}
        <div className="absolute top-2 right-2 flex flex-col space-y-2">
          {!isUpcoming && (
            <span className="bg-gray-500 text-white text-xs px-2 py-1 rounded-full">
              Past Event
            </span>
          )}
          {isFull && (
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
              Full
            </span>
          )}
          {event.price > 0 && (
            <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">
              ${event.price}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2">
            {event.title}
          </h3>
          <p className="text-gray-600 text-sm line-clamp-2 mt-1">
            {event.description}
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center text-sm text-gray-500">
            <Calendar className="h-4 w-4 mr-2" />
            <span>{formatDate(event.date)} at {formatTime(event.date)}</span>
          </div>
          
          <div className="flex items-center text-sm text-gray-500">
            <MapPin className="h-4 w-4 mr-2" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
          
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-2" />
              <span>
                {event.currentAttendees}
                {event.maxAttendees > 0 && ` / ${event.maxAttendees}`}
              </span>
            </div>
            
            <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded-full">
              {event.category}
            </span>
          </div>
        </div>

        <div className="pt-2">
          <Link
            to={`/events/${event._id}`}
            className="btn-primary w-full text-center"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  )
}

export default EventCard 
import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Database, Loader } from 'lucide-react'
import toast from 'react-hot-toast'

const DemoDataButton = () => {
  const { isAdmin } = useAuth()
  const [loading, setLoading] = useState(false)

  const addDemoData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/demo-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      if (response.ok) {
        toast.success('Demo data added successfully!')
        // Refresh the page to show new data
        window.location.reload()
      } else {
        toast.error('Failed to add demo data')
      }
    } catch (error) {
      toast.error('Failed to add demo data')
    } finally {
      setLoading(false)
    }
  }

  if (!isAdmin) return null

  return (
    <div className="text-center mb-8">
      <button
        onClick={addDemoData}
        disabled={loading}
        className="btn-secondary flex items-center space-x-2 mx-auto"
      >
        {loading ? (
          <Loader className="h-5 w-5 animate-spin" />
        ) : (
          <Database className="h-5 w-5" />
        )}
        <span>{loading ? 'Adding Demo Data...' : 'Add Demo Data'}</span>
      </button>
      <p className="text-sm text-gray-500 mt-2">
        Quick way to populate the database with sample events
      </p>
    </div>
  )
}

export default DemoDataButton

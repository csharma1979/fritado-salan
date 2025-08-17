import React, { useState, useEffect } from 'react'
import {
  fetchBlogsByTopic,
  getBlogStatusByTopic,
  approveBlog,
  saveBlogCount,
} from '../../../services/BlogTopicApi'

export const useBlogDetails = (topic) => {
  const [status, setStatus] = useState('pending')
  const [blogDetails, setBlogDetails] = useState(null)

  useEffect(() => {
    fetchBlogDetails(topic)
    fetchBlogStatus(topic)
  }, [topic])

  const fetchBlogDetails = async (topic) => {
    try {
      const response = await fetchBlogsByTopic(topic)
      setBlogDetails(response)
    } catch (error) {
      console.error('Error fetching blog details:', error)
    }
  }

  const fetchBlogStatus = async (topic) => {
    try {
      const response = await getBlogStatusByTopic(topic)
      const blogStatus = response.data.status
      setStatus(blogStatus)
    } catch (error) {
      console.error('Error fetching blog status:', error)
    }
  }

  const handleToggle = async () => {
    try {
      if (status === 'pending') {
        setStatus('approved')
        const response = await approveBlog(blogDetails.blogId)
        if (response.success) {
          setStatus('approved')
          try {
            await saveBlogCount()
          } catch (error) {
            console.error('Error updating blog counts:', error)
          }
        }
      }
    } catch (error) {
      console.error('Error toggling blog status:', error)
    }
  }

  const extractImagePath = (path) => {
    if (typeof path === 'string') {
      const basePath = 'F:\\Fritado - WEBSITE\\Portal-platform\\Backend\\controllers\\BlogImage\\'
      return path.replace(basePath, '').replace(/\\/g, '/')
    }
    return ''
  }

  
  return {
    status,
    handleToggle,
    extractImagePath,
  }
}

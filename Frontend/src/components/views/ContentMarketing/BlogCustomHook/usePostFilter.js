import { useState, useEffect } from 'react'
import { useUpcomingBlogData } from './useUpcomingBlogData'

const usePostFilter = (topics) => {
  const [activeTab, setActiveTab] = useState('All')
  const { statusMap, blogCounts } = useUpcomingBlogData()

  const [filters, setFilters] = useState({
    status: 'All',
    sort: 'Newest',
    dateRange: { startDate: null, endDate: null },
  })

  const filterBlogs = () => {
    let filteredBlogs = topics
    // Apply tab filter
    if (activeTab !== 'All') {
      if (activeTab === 'Pending')
        filteredBlogs = filteredBlogs.filter((topic) => statusMap[topic]?.status !== 'approved')
      if (activeTab === 'approved') {
        filteredBlogs = filteredBlogs.filter(
          (topic) =>
            statusMap[topic]?.blogPostingStatus === 'Pending' &&
            statusMap[topic]?.status === 'approved',
        )
      }
      if (activeTab === 'Published')
        filteredBlogs = filteredBlogs.filter(
          (topic) => statusMap[topic]?.blogPostingStatus === 'Published',
        )
    }

    // Apply status filter
    if (filters.status !== 'All') {
      if (filters.status === 'Pending')
        filteredBlogs = filteredBlogs.filter((topic) => statusMap[topic]?.status !== 'approved')
      if (filters.status === 'Approved') {
        filteredBlogs = filteredBlogs.filter(
          (topic) =>
            statusMap[topic]?.blogPostingStatus === 'Pending' &&
            statusMap[topic]?.status === 'approved',
        )
      }
      if (filters.status === 'Published')
        filteredBlogs = filteredBlogs.filter(
          (topic) => statusMap[topic]?.blogPostingStatus === 'Published',
        )
    }

    const { startDate, endDate } = filters.dateRange
    if (startDate || endDate) {
      filteredBlogs = filteredBlogs.filter((topic) => {
        const statusDetails = statusMap[topic]
        const publishDate = new Date(statusDetails?.publishDate)
        const isAfterStart = startDate ? publishDate >= new Date(startDate) : true
        const isBeforeEnd = endDate ? publishDate <= new Date(endDate) : true
        return isAfterStart && isBeforeEnd
      })
    }

    // Apply sorting
    if (filters.sort === 'Newest') {
      filteredBlogs.sort(
        (a, b) => new Date(statusMap[b]?.publishDate) - new Date(statusMap[a]?.publishDate),
      )
    } else if (filters.sort === 'Oldest') {
      filteredBlogs.sort(
        (a, b) => new Date(statusMap[a]?.publishDate) - new Date(statusMap[b]?.publishDate),
      )
    }

    return filteredBlogs
  }

  const updateFilters = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }))
  }

  const resetFilters = () => {
    setFilters({
      status: 'All',
      sort: 'Newest',
      dateRange: { startDate: null, endDate: null },
    })
    setActiveTab('All')
  }

  const getPostCount = () => {
    switch (activeTab) {
      case 'Pending':
        return blogCounts?.PendingBlogs || 0
      case 'approved':
        return blogCounts?.ApprovedBlogs || 0
      case 'Published':
        return blogCounts?.PublishedBlogs || 0
      default:
        return (
          blogCounts?.PendingBlogs + blogCounts?.PublishedBlogs + blogCounts?.ApprovedBlogs || 0
        )
    }
  }

  return {
    filterBlogs,
    setActiveTab,
    activeTab,
    updateFilters,
    filters,
    resetFilters,
    getPostCount,
  }
}

export default usePostFilter

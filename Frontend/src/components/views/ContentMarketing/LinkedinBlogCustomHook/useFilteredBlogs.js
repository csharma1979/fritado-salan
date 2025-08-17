import { useState } from 'react'
//Linkedin filter hook code

const useFilteredBlogs = (blogData) => {
  const [activeTab, setActiveTab] = useState('All')
  const [filters, setFilters] = useState({
    status: 'All',
    sort: 'Newest',
    dateRange: { startDate: null, endDate: null },
  })

  const filterBlogs = () => {
    let filteredBlogs = Array.isArray(blogData) ? [...blogData] :[]

    // Apply tab filter
    if (activeTab !== 'All') {
      if (activeTab === 'Pending')
        filteredBlogs = filteredBlogs.filter((blog) => blog.status === 'pending')
      if (activeTab === 'approved')
        filteredBlogs = filteredBlogs.filter(
          (blog) => blog.blogPostingStatus === 'Pending' && blog.status === 'approved',
        )
      if (activeTab === 'Published')
        filteredBlogs = filteredBlogs.filter((blog) => blog.blogPostingStatus === 'Published')
    }

    // Apply status filter
    if (filters.status !== 'All') {
      if (filters.status === 'Pending')
        filteredBlogs = filteredBlogs.filter((blog) => blog.status === 'pending')
      if (filters.status === 'Approved')
        filteredBlogs = filteredBlogs.filter(
          (blog) => blog.blogPostingStatus === 'Pending' && blog.status === 'approved',
        )
      if (filters.status === 'Published')
        filteredBlogs = filteredBlogs.filter((blog) => blog.blogPostingStatus === 'Published')
    }

    const { startDate, endDate } = filters.dateRange
    if (startDate || endDate) {
      filteredBlogs = filteredBlogs.filter((blog) => {
        const rawPublishDate = blog.PublishDate // Raw date from DB
        const publishDate = new Date(rawPublishDate) // Convert to Date object

        const isAfterStart = startDate ? publishDate >= new Date(startDate) : true
        const isBeforeEnd = endDate ? publishDate <= new Date(endDate) : true

        return isAfterStart && isBeforeEnd
      })
    }

    // Apply sorting
    if (filters.sort === 'Newest') {
      filteredBlogs.sort((a, b) => new Date(b.PublishDate) - new Date(a.PublishDate))
    } else if (filters.sort === 'Oldest') {
      filteredBlogs.sort((a, b) => new Date(a.PublishDate) - new Date(b.PublishDate))
    }

    return filteredBlogs
  }

  const updateFilters = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }))
  }

  const resetFilters = () => {
    setFilters({
      // status: 'All',
      sort: 'Newest',
      dateRange: { startDate: null, endDate: null },
    })
    setActiveTab('All')
  }

  return { filterBlogs, setActiveTab, activeTab, updateFilters, filters, resetFilters, setFilters }
}

export default useFilteredBlogs

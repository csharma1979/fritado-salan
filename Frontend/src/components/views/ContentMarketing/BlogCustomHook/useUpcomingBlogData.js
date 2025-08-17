import { useState, useEffect, useCallback } from 'react'
import { toast } from 'react-hot-toast'
import axios from 'axios'
import {
  getBlogStatusByTopic,
  downloadBlogTopicsExcel,
  deleteBlogAndBlogTopic,
  fetchBlogCount,
  saveBlogCount,
} from '../../../services/BlogTopicApi'

import { useBlogTopicGenerate } from '../BlogCustomHook/useBlogTopicGenerate'

const BASE_URL = process.env.REACT_APP_BASE_URL

// Helper to split array into chunks
const chunkArray = (arr, size) => {
  const chunks = []
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size))
  }
  return chunks
}

export const useUpcomingBlogData = () => {
  const { topics, setTopics } = useBlogTopicGenerate()

  const [statusMap, setStatusMap] = useState({})
  const [blogCounts, setBlogCounts] = useState({
    PendingBlogs: 0,
    ApprovedBlogs: 0,
    PublishedBlogs: 0,
  })

  const loadBlogCounts = async () => {
    try {
      await saveBlogCount()
      const response = await fetchBlogCount()

      const { PendingBlogs, PublishedBlogs, ApprovedBlogs } = response.data
      setBlogCounts({
        PendingBlogs: PendingBlogs || 0,
        ApprovedBlogs: ApprovedBlogs || 0,
        PublishedBlogs: PublishedBlogs || 0,
      })
      //setBlogCounts(response.data)
    } catch (err) {
      console.error(err.message)
    }
  }

  const updateTopics = async () => {
    fetchBlogStatusForTopics()
  }

  useEffect(() => {
    loadBlogCounts()
  }, [])

  const fetchBlogStatusForTopics = useCallback(async () => {
    try {
      if (!topics.length) return

      // 🚀 Optimized: batch fetch
      const blogStatusList = await getBlogStatusByTopic(topics)

      const newStatusMap = blogStatusList.reduce((acc, item) => {
        acc[item.blogTopic] = {
          blogId: item.blogId,
          status: item.status,
          publishDate: item.publishDate || 'N/A',
          approvedDate: item.approvedDate || 'N/A',
          blogPostingStatus: item.blogPostingStatus || 'N/A',
          PostingDate: item.PostingDate || 'N/A',
          redditPostStatus: item.redditPostStatus || 'N/A',
        }
        return acc
      }, {})

      setStatusMap(newStatusMap)
    } catch (error) {
      console.error('Error while fetching blog statuses:', error)
    }
  }, [topics])

  useEffect(() => {
    if (topics.length > 0) {
      fetchBlogStatusForTopics()
    }
  }, [topics, fetchBlogStatusForTopics])

  //download excel file
  const handleDownloadExcel = async () => {
    try {
      const excelBlob = await downloadBlogTopicsExcel()
      const url = window.URL.createObjectURL(new Blob([excelBlob]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'blog_topics.xlsx')
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
    } catch (error) {
      console.error('Failed to download Excel file:', error)
    }
  }

  const updatePublishDate = async (blogId, date) => {
    try {
      if (blogId) {
        const response = await axios.put(`${BASE_URL}/api/openAi/update-publish-date`, {
          blogId,
          publishDate: date,
        })

        const topicToUpdate = Object.keys(statusMap).find(
          (topic) => statusMap[topic].blogId === blogId,
        )

        setStatusMap((prevStatusMap) => ({
          ...prevStatusMap,
          [topicToUpdate]: {
            ...prevStatusMap[topicToUpdate],
            publishDate: date,
          },
        }))
      }
    } catch (error) {
      console.log('Error updating publish date:', error)
      toast.error('Something went wrong while updating date.')
    }
  }

  const handleDateChange = (date, blogId) => {
    if (date && blogId) {
      updatePublishDate(blogId, date)
    }
  }

  //delete blogtopic and blogDetails
  const handleDeleteButtonClick = async (topic) => {
    try {
      const response = await deleteBlogAndBlogTopic(topic)
      toast.success(response.message)
      await saveBlogCount()
    } catch (error) {
      throw error
    }
  }

  const handleUpdateStatus = (topic, updatedStatus) => {
    setStatusMap((prevStatusMap) => ({
      ...prevStatusMap,
      [topic]: {
        ...prevStatusMap[topic],
        ...updatedStatus,
      },
    }))
  }

  return {
    statusMap,
    setStatusMap,
    handleDownloadExcel,
    handleDateChange,
    handleDeleteButtonClick,
    setBlogCounts,
    blogCounts,
    handleUpdateStatus,
  }
}

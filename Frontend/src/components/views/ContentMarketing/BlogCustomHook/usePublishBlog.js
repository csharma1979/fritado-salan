import { useEffect, useState } from 'react'
import { fetchWebsiteDetails } from '../../../services/ConnectWebsite/WebsiteSelection'
import { useUpcomingBlogData } from './useUpcomingBlogData'
import { toast } from 'react-hot-toast'
import {
  publishBlogtophp,
  publishBlogtoWordpress_f,
  saveBlogCount,
  publishBlogtoNodejs,
} from '../../../services/BlogTopicApi'
import AlertPostModal from '../../Automation/GenericPostComponents/AlertPostModal'

export const usePublishBlog = () => {
  const [websiteDetails, setWebsiteDetails] = useState(null)
  const [loadingForcePosting, setLoadingForcePosting] = useState(false)
  const [isAlertForcePost, setIsAlertForcePost] = useState(false)
  const { setStatusMap ,statusMap } = useUpcomingBlogData()

  useEffect(() => {
    const fetchDetails = async () => {
      const res = await fetchWebsiteDetails()

      setWebsiteDetails(res)
    }

    fetchDetails()
  }, [])

  //force auto post
  const handlePublish = async (blogId, topic) => {
    if (!blogId) {
      console.error('Blog ID is not defined')
      return
    }
    if (!websiteDetails || websiteDetails.length === 0) {
      setIsAlertForcePost(true)
      return
    }
    const technology = websiteDetails[0]?.technology

    if (!technology) {
      setIsAlertForcePost(true)
      return
    }

    setLoadingForcePosting(true)
    try {
      let response;

      if (technology === 'Wordpress') {
        response = await publishBlogtoWordpress_f(blogId)
      } else if (technology === 'PHP') {
        response = await publishBlogtophp(blogId)
      } else if (technology === 'NodeJs') {
        response = await publishBlogtoNodejs(blogId)
      } else {
        console.error('Unsupported technology:', technology)
        return
      }
      
      if (response?.success ) {
        toast.success('Blog posted successfully!')
        const topicKey = Object.keys(statusMap).find(
          (key) => statusMap[key].blogId === blogId
        )
        console.log(topicKey , "topicKey from publish ")
        if (topicKey) {
        setStatusMap((prevStatusMap) => {
          const updatedStatus = { ...prevStatusMap[topicKey], blogPostingStatus: 'Published' }
          return {
            ...prevStatusMap,
            [topicKey]: updatedStatus,
          }
        })
      }
        // toast.success('Blog posted successfully!')

        await saveBlogCount()
      }
    } catch (error) {
      toast.error('Please try again')
      console.error('Error publishing blog:', error)
    } finally {
      setLoadingForcePosting(false)
    }
  }

  return {
    handlePublish,
    loadingForcePosting,
    isAlertForcePost,
    setIsAlertForcePost,
    websiteDetails,
  }
}

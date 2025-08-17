import { useState, useEffect } from 'react'
import { getKeyWords } from '../../../services/onBoarding/KeywordApi'
import { getProductService, getLocation } from '../../../services/onBoarding/businessProfileApi'
import {
  fetchingAboutBusiness,
  fetchOpenAITopics,
  saveBlogTopic,
  gettingBlogTopics,
  saveBlogCount,
} from '../../../services/BlogTopicApi'
import { getBillingDetailsOfUser } from '../../../services/BillingPlans-payment'
import { useGenerateBlog } from './useGenerateBlog'
import { getUserDetails } from '../../../services/Auth/AuthApi'
import { useSelector } from 'react-redux'

export const useBlogTopicGenerate = () => {
  const [topics, setTopics] = useState([])
  //const user = useSelector((state) => state.auth.user)
  // const [userDetails, setUserDetails] = useState(user)
  const [existingTopicCount, setExistingTopicCount] = useState(0)
  const [businessData, setBusinessData] = useState({
    aboutBusiness: '',
    industryType: '',
    keywords: '',
    productsAndServices: '',
    location: '',
  })
  const { handleEyeButtonClick } = useGenerateBlog()

  // Function to validate and generate blog topics
  const validateAndGenerateTopics = async () => {
    try {
      const userDetails = await getUserDetails()
      console.log(userDetails, 'userDetails')
      const billingDetailsRes = await getBillingDetailsOfUser()
      const billingDetails = billingDetailsRes.data.data
      console.log(billingDetails, 'billingDetails')

      const currentDate = new Date()
      const paymentDueDate = new Date(billingDetails.paymentDueDate)
      console.log(paymentDueDate, 'paymentDueDate')
      const { accountStatus } = userDetails

      // Validate account status and payment due date
      if (accountStatus === 'Active' && paymentDueDate > currentDate && billingDetails.activePlan) {
        // Check total blogs in the billing period
        const totalBlogsInBillingPeriod = 2

        if (totalBlogsInBillingPeriod) {
          console.log(`Generating ${totalBlogsInBillingPeriod} blog topics`)
          const newTopics = await getAboutBusiness(totalBlogsInBillingPeriod)
          return newTopics
        } else {
          console.log('Blog limit for this billing period has been reached')
        }
      } else {
        console.log('User is inactive or payment is overdue')
      }
    } catch (error) {
      console.error('Error during validation or generation', error)
    }
  }
  //fetching business data to generate blog topic using AI
  const getAboutBusiness = async (remainingBlogs) => {
    try {
      const { aboutBusiness, industryType } = await fetchingAboutBusiness()
      const keywords = await getKeyWords()
      const productsAndServices = await getProductService()
      const location = await getLocation()

      setBusinessData({
        aboutBusiness,
        industryType,
        keywords,
        productsAndServices,
        location,
      })
      await getOpenAITopics(
        aboutBusiness,
        keywords,
        industryType,
        productsAndServices,
        location,
        remainingBlogs,
      )
    } catch (error) {
      console.log('Error while fetching business data', error)
    }
  }

  //function to generate blog topic using AI
  const getOpenAITopics = async (
    aboutBusiness,
    keywords,
    industryType,
    productsAndServices,
    location,
    blogCount,
  ) => {
    try {
      const generatedTopics = await fetchOpenAITopics(
        aboutBusiness,
        keywords,
        industryType,
        productsAndServices,
        location,
        blogCount,
      )

      const cleanedTopics = generatedTopics
        .map((topic) => {
          // Remove inverted commas and numbers
          return topic
            .replace(/^[\d."]+/g, '')
            .replace(/"/g, '')
            .trim()
        })
        .filter((topic) => topic.trim() !== '')
      setTopics(cleanedTopics)
      console.log('cleanedTopics', cleanedTopics)
      await saveBlogTopic(cleanedTopics)
      await saveBlogCount()
      cleanedTopics.forEach((topic) => handleEyeButtonClick(topic))
    } catch (error) {
      console.log('Error while fetching topics:', error)
    }
  }

  const fetchBlogTopics = async () => {
    try {
      const blogTpcResponse = await gettingBlogTopics()
      if (blogTpcResponse && Array.isArray(blogTpcResponse)) {
        setExistingTopicCount(blogTpcResponse.length)
        setTopics(blogTpcResponse)
      } else {
        setExistingTopicCount(0)
        setTopics([])
      }
    } catch (error) {
      console.log('Error while fetching blog topics', error)
    }
  }

  useEffect(() => {
    fetchBlogTopics()
  }, [])

  return {
    topics,
    setTopics,
    getAboutBusiness,
    validateAndGenerateTopics,
  }
}

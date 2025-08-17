import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { getUserBusinessData } from '../../../services/onBoarding/businessProfileApi'
import { handleLinkedinBlog } from '../../../services/SocialMediaBlogService/LinkeidnBlogService'
import {
  saveAllBlogs,
  fetchBlogsByTopic,
  getBlogStatusByTopic,
  BlogGenerate,
  handleBlogImage,
  fetchALLblogs,
  saveBlogCount,
} from '../../../services/BlogTopicApi'

import { getBillingDetailsOfUser, getPaymentDetails } from '../../../services/BillingPlans-payment'
import { fetchAllPackages } from '../../../services/Subscription/PackageManagerService'
import { getUserDetails } from '../../../services/Auth/AuthApi'

/// try to extract userdetail from redux , avoid  getUserDetails api call -> todo
export const useGenerateBlog = () => {
  const [generatedBlogs, setGeneratedBlogs] = useState([])
  const [loadingViewPost, setLoadingViewPost] = useState(false)

  const validateAndGenerateTopics = async () => {
    try {
      const userDetails = await getUserDetails()
      const billingDetailsRes = await getBillingDetailsOfUser()
      const paymentDetailsRes = await getPaymentDetails()
      const packageDetails = await fetchAllPackages()
      const billingDetails = billingDetailsRes.data.data
      const paymentDetails = paymentDetailsRes.data.data

      const currentDate = new Date()
      const paymentDueDate = new Date(billingDetails.paymentDueDate)

      const { accountStatus } = userDetails

      // Validate account status and payment due date
      if (accountStatus === 'Active' && paymentDueDate > currentDate && billingDetails.activePlan) {
        const activePlan = billingDetails.activePlan
        console.log(activePlan, 'activePlan ')
        const activePackage = packageDetails.packages.find((pkg) => pkg.packageName === activePlan)

        if (!activePackage) {
          console.log('No active package found for this plan')
          return false
        }

        // Extract the numeric blog count from the string (e.g., "5 Blogs")
        const blogLimit = parseInt(activePackage.blogPost.split(' ')[0], 10)

        console.log(`Blog Limit for the Active Plan: ${blogLimit}`)
        const activePayments = paymentDetails
          .filter((payment) => {
            //console.log('Checking payment:', payment) // Log each payment
            const paymentStart = new Date(payment.planStart)
            const paymentEnd = new Date(payment.paymentDueDate)
            const isWithinDateRange = paymentStart <= currentDate && currentDate <= paymentEnd

            return (
              payment.planName === activePlan &&
              // payment.paymentStatus === 'Paid' &&
              isWithinDateRange
            )
          })
          .sort((a, b) => new Date(b.planStart) - new Date(a.planStart))

        const activePayment = activePayments[0]
        console.log(activePayment, 'Active Payment of this user')

        if (!activePayment) {
          console.log('No active payment found for this plan')
          return false
        }

        const { planStart, paymentDueDate: planEnd } = activePayment

        // Check total blogs in the billing period
        const totalBlogsInBillingPeriod = await fetchBlogCountInBillingPeriod(planStart, planEnd)
        console.log(
          `Total Blogs Generated in  ${planStart}  ${planEnd} Billing Period: ${totalBlogsInBillingPeriod}`,
        )

        const remainingBlogs = blogLimit - totalBlogsInBillingPeriod
        console.log(`Remaining Blogs that Can Be Generated: ${remainingBlogs}`)
        if (totalBlogsInBillingPeriod < blogLimit) {
          console.log(
            `Validation Successful: ${remainingBlogs} blogs can still be generated between  ${planStart}  ${planEnd} .`,
          )
          return true
        } else {
          toast.error('Blog limit reached. Upgrade to continue!')
          console.warn('Blog limit reached for this billing period.')
          return false
        }
      } else {
        toast.error('Cannot generate topics: Account inactive or payment overdue.')
        console.warn('User account inactive or payment overdue.')
        return false
      }
    } catch (error) {
      console.error('Error during validation or generation', error)
    }
  }

  const fetchBlogCountInBillingPeriod = async (planStart, planEnd) => {
    try {
      const allBlogs = await fetchALLblogs()

      const startDate = new Date(planStart)
      const endDate = new Date(planEnd)

      const blogsInPeriod = allBlogs.filter((blog) => {
        const blogDate = new Date(blog.createdAt)
        return (
          blogDate >= startDate &&
          blogDate <= endDate &&
          (blog.blogPostingStatus === 'Published' || blog.blogPostingStatus === 'Pending')
        )
      })
      console.log(blogsInPeriod, 'blogsInPeriod')
      return blogsInPeriod.length
    } catch (error) {
      console.log('Error while fetching blog count in billing period', error)
      return 0
    }
  }

  const BlogsAndImageGenerate = async (singleTopic) => {
    setLoadingViewPost(true)
    try {
      const canGenerate = await validateAndGenerateTopics()

      if (!canGenerate) {
        return
      }
      console.log(`Starting blog generation for: ${singleTopic}`)

      const trimmedTopic = singleTopic.trim()

      console.log(`Generating blog for topic: ${trimmedTopic}`)

      const res = await getUserBusinessData()
      const targetAudience = res.data.targetAudience || []

      //Step 1: Generate blog content
      const blogContent = await BlogGenerate(trimmedTopic, targetAudience)
      if (!blogContent) {
        throw new Error('Blog content generation failed.')
      }

      //Step 2: Save the generated blog
      const saveResponse = await saveAllBlogs(trimmedTopic, blogContent)
      console.log('Save response:', saveResponse)
      const blogId = saveResponse?.data?._id

      if (blogId) {
        // Step 3: Generate and save blog image
        const blogImageUrl = await handleBlogImage(blogId, trimmedTopic, blogContent)
        console.log('Generated blog image URL:', blogImageUrl)

        // Update generated blogs state
        setGeneratedBlogs((prevBlogs) => [
          ...prevBlogs,
          { topic: trimmedTopic, blogContent, blogImageUrl },
        ])

        console.log(`Blog and image saved successfully for topic: ${trimmedTopic}`)
        // Step 4: Generate LinkedIn post content
        const linkedInContent = await handleLinkedinBlog(blogId, trimmedTopic, blogContent)
        console.log('Generated LinkedIn post content:', linkedInContent)
      } else {
        console.error('Failed to save the blog. Blog ID is missing.')
      }
    } catch (error) {
      console.error('Error while generating blog and image:', error)
    } finally {
      setLoadingViewPost(false)
    }
  }

  const handleEyeButtonClick = async (topic) => {
    try {
      //Step 1: Check if the blog exists in the database
      const blogResponse = await fetchBlogsByTopic(topic)

      if (blogResponse?.data) {
        return blogResponse
      } else {
        console.log(`Blog not found for topic: ${topic}. Generating...`)

        //Step 2: Generate blog content
        await BlogsAndImageGenerate(topic)
        try {
          await saveBlogCount()
          console.log('Blog counts updated successfully')
        } catch (error) {
          console.error('Error updating blog counts:', error)
        }
        //  Re-fetch blog after generation
        const generatedBlog = await fetchBlogsByTopic(topic)
        if (generatedBlog?.data) {
          return generatedBlog
        }
      }
    } catch (error) {
      console.error('Error in handling blog generation/view:', error)
    }
  }

  return { handleEyeButtonClick, generatedBlogs, loadingViewPost }
}

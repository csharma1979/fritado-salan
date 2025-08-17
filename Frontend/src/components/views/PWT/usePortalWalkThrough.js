import { useState } from 'react'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { PORTAL_API_ROUTES } from '../../services/APIURL/Apis'
import { toast } from 'react-hot-toast'
import { fetchPromptDetails } from '../../services/PromptService/PromptService'
import { updateProgress } from '../../services/Auth/AuthApi'
import { useBlogTopicGenerate } from '../ContentMarketing/BlogCustomHook/useBlogTopicGenerate'
import { savingKeyWordContent } from '../../services/onBoarding/KeywordApi'
import { getUserBusinessData } from '../../services/onBoarding/businessProfileApi'
import {
  savingBusinessContent,
  savingServiceContent,
  savingLocationContent,
  fetchWebsiteName,
} from '../../services/portal/portalWT'

export const usePortalWalkThrough = () => {
  const user = useSelector((state) => state.auth.user)
  const [websiteName, setWebsiteName] = useState('')
  const [industryType, setIndustryType] = useState('')
  const [cleanContent, setCleanContent] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [messageIndex, setMessageIndex] = useState(0)
  const [showPopup, setShowPopup] = useState(false)
  const [errorOccurred, setErrorOccurred] = useState(false)
  const [userLocation, setUserLocation] = useState(user)
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { validateAndGenerateTopics } = useBlogTopicGenerate()

  const messages = [
    {
      text: 'We’re starting the process to create personalized business insights just for you. Let’s get started!',
      buttonText: 'Continue to Analyze',
    },
    {
      text: 'This process usually takes 1–2 minutes. We’re gathering and processing the data to craft valuable insights for your business.',
      buttonText: 'Continue to Build Content',
    },
    {
      text: 'We’re finalizing everything to ensure your content meets the highest standards. You’re just moments away from accessing your dashboard!',
      buttonText: 'Complete the Final Step',
    },
    {
      text: 'Success! Your business insights are now ready to explore. Redirecting you to your dashboard...',
      buttonText: 'Go to My Dashboard',
    },
  ]

  const getIndustryType = async () => {
    const response = await getUserBusinessData()
    const industryRes = response.data.industryType
    const businessName = response.data.companyName
    localStorage.setItem('businessName', businessName)
    setIndustryType(industryRes)
  }

  const fetchUserwebsiteName = async (e) => {
    setLoading(true)
    try {
      const zerothIndexValue = await fetchWebsiteName()
      console.log('About Business Response', zerothIndexValue)
      setWebsiteName(zerothIndexValue)
      getIndustryType()
      handleSubmit()
    } catch (error) {
      console.log(error, 'Error in portal walk Through while fetching website name of business')
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    setLoading(true)
    try {
      const scrapeUrl = `${PORTAL_API_ROUTES.WEBSITE_SCRAPE}`

      const response = await axios.post(
        scrapeUrl,

        { website_name: websiteName },
      )
      const { summary } = response.data
      console.log('cleanContent ', summary)
      setCleanContent(summary)
      analyzeAboutBusiness(summary)
    } catch (error) {
      setLoading(false)
      setErrorOccurred(true)
      console.error('Error in fetching content of scrapped website:', error)
    }
  }

  const handleNextMessage = () => {
    if (messageIndex < messages.length - 1) {
      setMessageIndex((prev) => prev + 1)
      if (errorOccurred) {
        setErrorOccurred(false)
        setShowPopup(true)
      }
    }

    fetchUserwebsiteName()
  }

  const analyzeAboutBusiness = async (cleanContent) => {
    const prompt = `

    Based on the following scraped website content, generate a compelling and well-structured 'About Us' section for the business. 
    The content should be engaging, professional, and SEO-friendly while maintaining clarity and conciseness. 
    Highlight the company's mission, services, unique value propositions, and any key differentiators. Keep the tone formal, 
    and ensure the text is suitable for a website. Here's the scraped content: ${cleanContent} and Business name: ${websiteName}
    You are an expert in crafting SEO-optimized web content  in HTML format. Given a website's content dump, analyze it thoroughly .

  `

    const data = {
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 2500,
      top_p: 1.0,
      frequency_penalty: 0.52,
      presence_penalty: 0.5,
    }

    try {
      const response = await axios.post('https://api.openai.com/v1/chat/completions', data, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_SECRET_KEY}`,
        },
      })

      const messageContent = response.data.choices[0].message.content
      console.log('About Business Content:', messageContent)

      const htmlMatch = messageContent.match(/<html[\s\S]*<\/html>/i)
      const aboutBusiness = htmlMatch && htmlMatch[0] ? htmlMatch[0].trim() : null

     
      await savingBusinessContent(aboutBusiness)
      analyzeRemainingContent(messageContent)
    } catch (error) {
      console.error('Error in generating About Business content:', error)
      toast.error('Error generating About Us content. Please try again.')
    }
  }

  const analyzeRemainingContent = async (aboutBusiness) => {
    const prompt = `
    You are a content optimization expert. Based on the following details:

    1. Business name: ${websiteName}
    2. Business industry: ${industryType}
    3. Extracted website content: ${aboutBusiness}

    Provide the following:
    1. Keywords
    Create a list of at least 20 relevant business-related keywords based on the given ${industryType}, ${websiteName}, and ${aboutBusiness}.
    Focus on core services, products, and customer needs. Provide the keywords with estimated Google search volumes in
      [search volume] and Competition Level in [Competition Level].Generate at least 20 keywords in this response in tabular format and save under Keywords title. 
    2. Services
    Provide a list of services offered by ${websiteName}. Save this content without HTML format and save under Services title.

    3. Locations
    Provide a list of business locations for ${websiteName}. Save this content without HTML format and save under Locations title.

  `

    const data = {
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 2500,
      top_p: 1.0,
      frequency_penalty: 0.52,
      presence_penalty: 0.5,
    }

    try {
      const response = await axios.post('https://api.openai.com/v1/chat/completions', data, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_SECRET_KEY}`,
        },
      })

      const messageContent = response.data.choices[0].message.content
      console.log('Extracted Content:', messageContent)

      const keywordsRegex = /(?:\*\*\*Keywords|###\s*Keywords|Keywords):?\s*\n([\s\S]*?)(?=\n\nServices:|\n\nLocations:)/i;

      const servicesRegex = /Services:\s*([\s\S]*?)(?=\n\nLocations:)/i
      const locationsRegex = /Locations:\s*([\s\S]*)/i

      const keywordsMatch = messageContent.match(keywordsRegex)
      const servicesMatch = messageContent.match(servicesRegex)
      const locationsMatch = messageContent.match(locationsRegex)

      const keywords = keywordsMatch ? keywordsMatch[1].trim() : ''
      const services = servicesMatch ? servicesMatch[1].trim() : ''
      const locations = locationsMatch ? locationsMatch[1].trim() : ''

      console.log('Extracted Keywords:', keywords)

      const keywordsArray = keywords
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line)
      console.log('Formatted Keywords:', keywordsArray)

      await savingKeyWordContent(keywords)
      await savingServiceContent(services)
      await savingLocationContent(locations)
      await updateProgress('/portal-walk-through', true)

      validateAndGenerateTopics()
      navigate('/dashboard')
    } catch (error) {
      console.error('Error generating remaining content:', error)
      toast.error('Error generating additional content. Please try again.')
    }
  }

  return {
    fetchUserwebsiteName,
    handleNextMessage,
    messages,
    messageIndex,
    loading,
  }
}

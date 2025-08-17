import { useState, useEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import { useSelector } from 'react-redux'
import {
  saveWebsiteType,
  updateWebsiteConnectionStatus,
} from '../../../../services/ConnectWebsite/WebsiteSelection'

const useWordPressIntegration = (location, navigate) => {
  const [webhookStatus, setWebhookStatus] = useState('inactive')
  const [errorMessage, setErrorMessage] = useState('')
  const { domainData } = useSelector((state) => state.domain)
  const [loading, setLoading] = useState(false)
  const [webhookUrl, setWebhookUrl] = useState(domainData?.webhookUrl || '')
  const baseUrl = domainData?.fullUrl

  const fetchConnectionStatus = async () => {
    try {
      const stateData = location.state?.websiteData
      if (Array.isArray(stateData) && stateData?.length) {
        const matched = stateData.find(
          (site) => site?.technology === 'Wordpress' && site?.websiteConnection === 'Active',
        )

        if (matched) {
          setWebhookStatus('active')
        }
      }
    } catch (err) {
      console.log(err, 'Error fetching existing connection')
    }
  }

  const checkPluginStatus = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${baseUrl}/wp-json/fritadoai/v1/status`)

      if (response.data.status === 'active') {
        setWebhookStatus('active')
        toast.success('Plugin is successfully connected!')
        return 'active'
      } else {
        throw new Error('Connection failed')
      }
    } catch (error) {
      console.error('Error checking plugin status:', error)
      setWebhookStatus('inactive')
      setErrorMessage('There was an error connecting to the plugin. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleButtonClick = async () => {
    setErrorMessage('')
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }

    const isPluginActive = await checkPluginStatus()

    if (isPluginActive) {
      const { websiteType, technology } = location.state || {}

      const response = await saveWebsiteType({ websiteType: websiteType, technology: technology })

      const websiteId = response.data._id

      await updateWebsiteConnectionStatus(websiteId, 'Active')
      navigate('/connect')
    } else {
      console.log('Not saving website data.')
    }
  }

  useEffect(() => {
    fetchConnectionStatus()
  }, [])

  return {
    loading,
    webhookStatus,
    errorMessage,
    webhookUrl,
    handleButtonClick,
  }
}

export default useWordPressIntegration

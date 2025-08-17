import { useState, useEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import { useSelector } from 'react-redux'
import {
  saveWebsiteType,
  updateWebsiteConnectionStatus,
} from '../../../../services/ConnectWebsite/WebsiteSelection'

const usePhpIntegration = (location, navigate) => {
  const { domainData } = useSelector((state) => state.domain)
  const [errorMessage, setErrorMessage] = useState('')
  const [loading, setLoading] = useState(false)
  // const [webhookUrl, setWebhookUrl] = useState(domainData?.webhookUrl || '')
  const [webhookStatus, setWebhookStatus] = useState('inactive')

  const fetchConnectionStatus = async () => {
    try {
      const stateData = location.state?.websiteData
      if (Array.isArray(stateData) && stateData?.length) {
        const matched = stateData.find(
          (site) => site?.technology === 'PHP' && site?.websiteConnection === 'Active',
        )

        if (matched) {
          setWebhookStatus('active')
        }
      }
    } catch (err) {
      console.log(err, 'Error fetching existing connection')
    }
  }

  const checkWebhookUrlStatus = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Token not found')
      const webHookUrl = `${domainData?.webhookUrl}/webhook.php`
      console.log(webHookUrl, 'webhook urll')
      const response = await axios.head(
        `/api/check-webhook?url=${encodeURIComponent(webHookUrl)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      )

      if (response.status === 200 && response.data === '') {
        setWebhookStatus('active')
        toast.success('Connection successful.')
        return 'active'
      } else {
        throw new Error('Connection failed')
      }
    } catch (error) {
      setWebhookStatus('inactive')
      setErrorMessage('Connection failed. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const handleButtonClick = async () => {
    setErrorMessage('')

    try {
      const status = await checkWebhookUrlStatus()
      const { websiteType, technology } = location.state || {}
      
      if (status === 'active') {
        const response = await saveWebsiteType({ websiteType, technology })
        const websiteId = response.data._id
        await updateWebsiteConnectionStatus(websiteId, 'Active')

        navigate('/connect')
      }
    } catch (error) {
      console.error(error, 'while checking url status')
    }
  }

  useEffect(() => {
    fetchConnectionStatus()
  }, [])
  
  return {
    loading,
    webhookStatus,
    errorMessage,
    domainData,
    handleButtonClick,
  }
}

export default usePhpIntegration

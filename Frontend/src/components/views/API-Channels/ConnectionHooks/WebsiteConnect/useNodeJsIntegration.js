import { useState, useEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import { useSelector } from 'react-redux'
import {
  saveWebsiteType,
  updateWebsiteConnectionStatus,
} from '../../../../services/ConnectWebsite/WebsiteSelection'

const useNodeJsIntegration = (location, navigate) => {
  const { domainData } = useSelector((state) => state.domain)
  const [webhookStatus, setWebhookStatus] = useState('inactive')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const fetchConnectionStatus = async () => {
    try {
      const stateData = location.state?.websiteData
      if (Array.isArray(stateData) && stateData?.length) {
        const matched = stateData.find(
          (site) => site?.technology === 'NodeJs' && site?.websiteConnection === 'Active',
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

      let webHookUrl = `${domainData?.webhookUrl}/api/webhook`

      const response = await axios.head(
        `/api/check-webhook?url=${encodeURIComponent(webHookUrl)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      )

      if (response.status === 200 && response.data === '') {
        toast.success('Connection successful.')
        setWebhookStatus('active')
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
      console.log(status, 'connection status')
      const { websiteType, technology } = location.state || {}
      console.log(location.state, 'state')
      if (status === 'active') {
        const response = await saveWebsiteType({ websiteType, technology })
        const websiteId = response.data._id
        await updateWebsiteConnectionStatus(websiteId, 'Active')

        navigate('/connect')
      }
    } catch (error) {
      console.log(error, 'while checking url status')
    }
  }
  useEffect(() => {
    fetchConnectionStatus()
  }, [])
  return { handleButtonClick, errorMessage, loading, webhookStatus, domainData }
}

export default useNodeJsIntegration

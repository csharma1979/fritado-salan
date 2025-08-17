import { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import {
  testAutoPost,
  deleteLinkedInData,
  fetchLinkedInData,
} from '../../../../services/ConnectWebsite/LinkedinService'

const useLinkedinConnect = (searchParams) => {
  const [accessToken, setAccessToken] = useState(null)
  const [dataForPage, setDataForPage] = useState([])
  const [profilePicture, setProfilePicture] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchProfilePic = async (urn, accessToken) => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_BASE_URL}/api/fetch-profile-pic`, {
        params: {
          urn: urn,
          accessToken: accessToken,
        },
      })

      const imageUrl = response.data?.url
      return imageUrl
    } catch (error) {
      console.error('Error fetching profile picture:', error)
      return ''
    }
  }

  const fetchLinkedInUserData = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        throw new Error('Token not found')
      }

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
      const response = await axios.get(
        `${process.env.REACT_APP_BASE_URL}/fetch/user-linkedin-data`,
        config,
      )

      const userData = response.data.data

      setDataForPage([
        {
          id: 1,
          name: `${userData.firstName} ${userData.lastName}`,
          appId: userData.linkedinId,
          appSecret: 'Hidden',
          status: 'Active',
        },
      ])
      const profilePicURN = userData.profilePicture

      const profilePicURL = await fetchProfilePic(profilePicURN, userData.accessToken)
      setProfilePicture(profilePicURL)
      setLoading(false)
    } catch (error) {
      console.error(
        'Error fetching LinkedIn data:',
        error.response ? error.response.data : error.message,
      )
      setLoading(false)
    }
  }

  const handleDeleteLinkedInData = async () => {
    const confirmDelete = window.confirm(
      'Are you sure you want to disconnect this LinkedIn account?',
    )
    if (!confirmDelete) return

    try {
      const response = await deleteLinkedInData()

      if (response.linkedinLogoutUrl) {
        window.open(response.linkedinLogoutUrl, '_blank')
      }
      window.location.href = `${process.env.FRONTEND_URL}/connect/connect-social-medias/linkedin-setting`
      setDataForPage([])
    } catch (error) {
      console.error('Error while disconnecting LinkedIn:', error)
      toast.error('Failed to disconnect LinkedIn account.')
    }
  }

  const handlePostToLinkedIn = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      return
    }

    try {
      const response = await axios.post(`${process.env.REACT_APP_BASE_URL}/test/linkedin-post`, {
        token: token,
      })

      toast.success('Test Successful! Your post was published to LinkedIn')
    } catch (error) {
      console.log(error.response?.data?.message || 'An error occurred while posting to LinkedIn')

      toast.error(
        'Test Failed! Unable to post to LinkedIn. Please check your connection or contact support',
      )
    }
  }

  useEffect(() => {
    fetchLinkedInUserData()
  }, [])

  return {
    dataForPage,
    profilePicture,
    loading,
    accessToken,
    fetchLinkedInUserData,
    handleDeleteLinkedInData,
    handlePostToLinkedIn,
  }
}

export default useLinkedinConnect

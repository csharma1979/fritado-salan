import { EMAIL_APIS } from '../APIURL/Apis'
import axios from 'axios'

export const fetchEmailConfigs = async () => {
  const url = `${EMAIL_APIS.GET_EMAIL_CONFIGS}`
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const emailConfigsResponse = await axios.get(url, config)

    return emailConfigsResponse.data.data
  } catch (error) {
    throw error
  }
}

export const setActiveEmailConfig = async ({ configId }) => {
  const url = `${EMAIL_APIS.ACTIVATE_EMAIL}`
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const emailConfigsResponse = await axios.post(url, { configId }, config)

    return emailConfigsResponse.data
  } catch (error) {
    throw error
  }
}

export const deactivateAllConfigs = async () => {
  const url = `${EMAIL_APIS.DEACTIVATE_ALL_EMAIL}`
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const response = await axios.post(url, {}, config)
    return response.data
  } catch (error) {
    throw error
  }
}

export const deleteEmailConfig = async ({ configId }) => {
  const url = `${EMAIL_APIS.DELETE_EMAIL_CONFIG}`
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }

    const emailConfigsResponse = await axios.delete(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      data: { configId },
    })

    return emailConfigsResponse.data
  } catch (error) {
    throw error
  }
}

export const getActiveEmail = async () => {
  const url = `${EMAIL_APIS.ACTIVE_EMAIL}`

  const token = localStorage.getItem('token')
  if (!token) {
    throw new Error('Token not found')
  }
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }

  const response = axios.get(url, config)
  return (await response).data
}

export const sendTestEmail = async (campaignId, recipientEmail) => {
  const url = `${EMAIL_APIS.SEND_TEST_EMAIL}`

  const token = localStorage.getItem('token')
  if (!token) throw new Error('Token not found')

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
  const response = await axios.post(
    url,
    {
      campaignId: campaignId,
      recipientEmail: recipientEmail,
    },
    config,
  )
  return response
}

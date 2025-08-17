import axios from 'axios'
import { AUTH_API_ROUTES } from '../APIURL/Apis'

export const fetchUserPhoneNumber = async (accessToken) => {
  try {
    const response = await axios.get(
      'https://people.googleapis.com/v1/people/me?personFields=phoneNumbers',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    )

    const phoneNumbers = response.data.phoneNumbers
    return phoneNumbers && phoneNumbers.length > 0 ? phoneNumbers[0].value : null
  } catch (error) {
    console.error('Error fetching phone number:', error)
    return null
  }
}

export const getUserDetails = async () => {
  try {
    const token = localStorage.getItem('token')
    const getUrl = `${AUTH_API_ROUTES.FETCH_PROFILE}`
    if (!token) {
      throw new Error('Token not found')
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
    const userResponse = await axios.get(getUrl, config)
    const details = userResponse.data.user
    //console.log('userResponse', details)
    return details
  } catch (error) {
    console.error('Error:', error.message)
    throw error
  }
}

export const updateContactNumber = async (contactNumber) => {
  try {
    const saveContactNumber = `${AUTH_API_ROUTES.SAVE_PROFILE}`
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
    const response = await axios.post(saveContactNumber, { contactNumber }, config)
    //console.log('contactNumber saving' , response.data)
    return response
  } catch (error) {
    console.error('Error:', error.message)
    throw error
  }
}

export const updateProgress = async (lastVisited, stepsCompleted) => {
  const token = localStorage.getItem('token')
  if (!token) {
    console.error('Token not found')
    return
  }

  try {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const response = await axios.post(
      '/api/auth/update-progress',
      { lastVisited, stepsCompleted },
      config,
    )
    //  console.log('Progress updated:', response.data)
    return response.data
  } catch (error) {
    console.error('Error updating progress:', error)
    throw error
  }
}

export const updateUserPlan = async (packageName) => {
  const url = `${AUTH_API_ROUTES.UPDATE_USER_PLAN}`
  const token = localStorage.getItem('token')
  if (!token) {
    console.error('Token not found')
    return
  }
  try {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const updatedPlan = axios.put(url, packageName, config)
    console.log(updatedPlan, ' updatedPlan')
  } catch (error) {
    console.log('error while updating user plan')

    throw error
  }
}

export const changePassword = async (currentPassword, newPassword, confirmPassword) => {
  try {
    const changePasswordURL = `${AUTH_API_ROUTES.CHANGE_PASSWORD}`
    const token = localStorage.getItem('token')

    if (!token) {
      throw new Error('Token not found')
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const response = await axios.post(
      changePasswordURL,
      { currentPassword, newPassword, confirmPassword },
      config,
    )
    console.log(response, 'change passowrd')
    return response
  } catch (error) {
    throw error
  }
}

export const saveSceurityPin = async (newPin) => {
  try {
    const updatePinURL = `${AUTH_API_ROUTES.UPDATE_SECURITY_PIN}`
    const token = localStorage.getItem('token')

    if (!token) {
      throw new Error('Token not found')
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const response = await axios.post(updatePinURL, { newPin }, config)

    return response
  } catch (error) {
    console.error('Error:', error.message)
    throw error
  }
}

export const updateUserProfileData = async (formData) => {
  const url = `${AUTH_API_ROUTES.UPDATE_PROFILE}`
  const token = localStorage.getItem('token')
  if (!token) {
    throw new Error('Token not found')
  }
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
  const response = await axios.post(url, formData, config)
  return response;
}


export const getAllUsersPayments = async()=>{
  const url = `${AUTH_API_ROUTES.FETCH_ALL_USER_PAYMENTS}`
  const response = await axios.get(url)
  return response;
}
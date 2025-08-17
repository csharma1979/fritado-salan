import axios from 'axios'
import { GOOGLE_ANALYTICS } from '../APIURL/Apis'

export const saveAnalyticsPropertyId = async (propertyId) => {
  const saveUrl = `${GOOGLE_ANALYTICS.SAVE_PROPERTY_ID}`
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
    const propertIdSaveResponse = await axios.post(saveUrl, { propertyId }, config)
    // console.log('saved', propertIdSaveResponse.data)
    return propertIdSaveResponse.data
  } catch (error) {
    console.log(`Error while Saving user's google analytics property id in database`, error)
    throw error
  }
}

export const fetchAnalyticsPropertyId = async () => {
  const getUrl = `${GOOGLE_ANALYTICS.FETCH_PROPERTY_ID}`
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
    const propertIdResponse = await axios.get(getUrl, config)
    // console.log(propertIdResponse, 'propertIdResponse')
    return propertIdResponse.data.propertyId
  } catch (error) {
    console.log(`Error while fetching user's google analytics property id from database`, error)
    throw error
  }
}

export const deleteAnalyticsPropertyId = async () => {
  const deleteUrl = `${GOOGLE_ANALYTICS.DELETE_PROPERTY_ID}`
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
    const deletionResponse = await axios.delete(deleteUrl, config)

    return deletionResponse
  } catch (error) {
    console.log(`Error while deleteing user's google analytics property id from database`, error)
    throw error
  }
}

// const fetchanalyticsUrl = `${GOOGLE_ANALYTICS.GET_ANALYTICS_DATA}?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`;
// const params = new URLSearchParams({ startDate, endDate }).toString();
// const fetchanalyticsUrl = `${GOOGLE_ANALYTICS.GET_ANALYTICS_DATA}?${params}`;
// Get Analytics Data Reporting
export const getAnalyticsDataReporting = async (startDate, endDate) => {
  const fetchanalyticsUrl = `${GOOGLE_ANALYTICS.GET_ANALYTICS_DATA}`;
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
   
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: { startDate, endDate }, // Pass startDate and endDate as query params
    }
    const response = await axios.get(fetchanalyticsUrl, config)
    const { formattedData, totals } = response.data
 
   
    return { formattedData, totals }
  } catch (error) {
    console.error('Error fetching Analytics Data Reporting:', error.response?.data || error.message)
    throw error
  }
}

export const getActiveUsersLast30Minutes = async () => {
  const fetchActiveanalyticsUrl = `${GOOGLE_ANALYTICS.GET_30MIN_ACTIVE_ANALYTICS_DATA}`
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
    const response = await axios.get(fetchActiveanalyticsUrl, config)
    return response.data;
  } catch (error) {
    console.error('Error fetching Active Users Data:', error)
    throw error
  }
}

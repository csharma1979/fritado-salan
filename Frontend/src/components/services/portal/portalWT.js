import axios from 'axios'
import { PORTAL_API_ROUTES } from '../APIURL/Apis'

export const fetchWebsiteName = async () => {
  const getWebsiteUrl = `${PORTAL_API_ROUTES.GET_PJ_NAME}`
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found , please login first')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const WebsiteName = await axios.get(getWebsiteUrl, config)
    return WebsiteName.data.data[0][0]
  } catch (error) {
    console.log(error, 'Error while fetching website name of business')
  }
}

export const scrapeWebsite = async (websiteName) => {
  const scrapeUrl = `${PORTAL_API_ROUTES.WEBSITE_SCRAPE}`
  const response = await axios.post(scrapeUrl, { website_name: websiteName })
  return response.data.cleanContent
}

export const savingBusinessContent = async (businessContent) => {
  try {
    const saveBusinessUrl = `${PORTAL_API_ROUTES.SAVE_BUSINESS}`
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
    const requestBody = {
      aboutBusiness: businessContent,
    }

    const BusinessContentResponse = await axios.post(saveBusinessUrl, requestBody, config)
    console.log('Business content saved:', BusinessContentResponse.data)
    return BusinessContentResponse.data.data
  } catch (error) {
    console.error('Error while saving business content of Open AI:', error)
  }
}

// using in portal page only
export const savingServiceContent = async (servicesContent) => {
  try {
    const saveServiceUrl = `${PORTAL_API_ROUTES.SAVE_PRODUCT_SERVICE}`
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const cleanedServices = servicesContent
      .split('\n')
      .map((service) => service.replace(/^\d+\.\s*/, '').trim())
      .filter((service) => service !== '' && service !== '###')

    const ServiceContentResponse = await axios.post(
      saveServiceUrl,
      { productAndServices: cleanedServices },
      config,
    )
    console.log('Service content saved:', ServiceContentResponse.data)
  } catch (Error) {
    console.log('Error received while saving Service data coming from Open AI', Error)
  }
}

// using in portal page only
export const savingLocationContent = async (locationsContent) => {
  try {
    const saveLocationUrl = `${PORTAL_API_ROUTES.SAVE_LOCATION}`
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
    const cleanedLocations = locationsContent
      .split('\n')
      .map((location) => location.replace(/^\d+\.\s*/, '').trim())
      .filter((location) => location !== '' && location !== '###')

    const LocationResponse = await axios.post(
      saveLocationUrl,
      { location: cleanedLocations },
      config,
    )
    console.log('Location content saved:', LocationResponse.data)
  } catch (Error) {
    console.log('Error received while saving location data coming from Open AI', Error)
  }
}

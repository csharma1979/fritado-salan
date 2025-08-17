import axios from 'axios'
import { LINKEDIN_CONNECTION } from '../APIURL/Apis'

// Delete LinkedIn account data
export const deleteLinkedInData = async () => {
  const url = `${LINKEDIN_CONNECTION.DISCONNECT_LINKEDIN}`
  try {
    //user token who is login into my website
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
    // const response = await axios.delete(url, config)
    const response = await axios.post(url, {}, config)
    console.log(response, 'deleteLinkedInData')
    return response.data
  } catch (error) {
    console.error(
      'Error deleting LinkedIn data:',
      error.response ? error.response.data : error.message,
    )
  }
}

// Test LinkedIn auto post-- to check
export const testAutoPost = async () => {
  const url = `${LINKEDIN_CONNECTION.TEST_POST}`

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
  const response = await axios.post(url, config)
  console.log(response, 'res test ')
  return response.data
}

//Fetch user linkedin data from db
export const fetchLinkedInData = async () => {
  const url = `${LINKEDIN_CONNECTION.FETCH_LINKEDIN_DATA}`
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
    const response = await axios.get(url, config)

    const userData = response.data.data
    return userData
  } catch (error) {
    console.error(
      'Error fetching LinkedIn data:',
      error.response ? error.response.data : error.message,
    )
  }
}

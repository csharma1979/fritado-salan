import axios from 'axios'
import { LEAD_APIS } from '../APIURL/Apis'

// Save Lead Prompt
export const fetchUserLeads = async () => {
  const url = `${LEAD_APIS.FETCH_USER_LEADS}`

  const token = localStorage.getItem('token')
  if (!token) {
    throw new Error('Token not found')
  }
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
  const response = await axios.get(url, config)

  return response.data || { leads: [] }
}

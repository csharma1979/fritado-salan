import axios from 'axios'
import { LEAD_APIS } from '../APIURL/Apis'

// Save Lead Prompt
export const saveLeadPrompt = async (leadPrompt) => {
  const url = `${LEAD_APIS.SAVE_LEAD_PROMPT}`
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
    const response = await axios.post(url, { leadPrompt }, config)
   
    return response.data
  } catch (error) {
    throw error
  }
}

// Get User's Lead Prompts
export const getUserLeadPrompts = async () => {
  const url = `${LEAD_APIS.FETCH_LEAD_PROMPT}`
  try {
    const token = localStorage.getItem('token'); 
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
    const response = await axios.get(url, config)
    
    return response.data;
  } catch (error) {
    throw error
  }
}

// Delete Lead Prompt
export const deleteLeadPrompt = async (id) => {
  const url = `${LEAD_APIS.DELETE_LEAD_PROMPT}/${id}`
  try {
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const response = await axios.delete(url, config)
    return response.data
  } catch (error) {
    throw error
  }
}

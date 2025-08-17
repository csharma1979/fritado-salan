import axios from 'axios'
import { CONTACT_APIS } from '../APIURL/Apis'

export const saveFolderName = async (folderName) => {
  const url = `${CONTACT_APIS.SAVE_FOLDERNAME}`
  try {
    const token = localStorage.getItem('token')
    if (!token) throw new Error('Token not found')

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
    const response = axios.post(url, { folderName }, config)
  } catch (error) {
    console.log(error, 'while saving folder name')
    throw error
  }
}

export const getFoldersAndContact = async () => {
  const url = `${CONTACT_APIS.FETCH_FOLDER_CONTACTS}`

  try {
    const token = localStorage.getItem('token')
    if (!token) throw new Error('Token not found')

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const response = await axios.get(url, config)
    return response.data
  } catch (error) {
    console.error(error, 'while fetching folders and contacts')
    throw error
  }
}

export const scheduleCampaign = async ({ campaignName, folderName, sendDate, sendTime }) => {
  const url = `${CONTACT_APIS.SCHEDULE_CAMPAIGN}`
  if (!folderName || !sendDate || !sendTime) {
    throw new Error('Missing required scheduling information')
  }

  const token = localStorage.getItem('token')
  if (!token) throw new Error('Authorization token not found')

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }

  const response = await axios.post(
    url,
    {
      campaignName,
      folderName,
      sendDate,
      sendTime,
    },
    config,
  )

  return response.data
}

export const getContactCountByCampaignId = async (campaignId) => {
  const url = `${CONTACT_APIS.COUNT_CAMPAIGN_CONTACTS}/${campaignId}`
  try {
    
    const response = await axios.get(url)
    return response.data
  } catch (error) {
    console.error('Error fetching contact count:', error)
    throw error
  }
}


export const uploadContacts = async (file, folderName) => {
  const url = `${CONTACT_APIS.UPLOAD_CONTACTS}`
  const token = localStorage.getItem('token')
  if (!token) throw new Error('Token not found')

  const formData = new FormData()
  formData.append('file', file)
  formData.append('folderName', folderName)

  const response = await axios.post(url, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
  })

  return response.data
}

export const saveSingleContact = async (contactData) => {
  const url = `${CONTACT_APIS.SAVE_SINGLE_CONTACT}`
  const token = localStorage.getItem('token')
  if (!token) throw new Error('Token not found')

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  }

  const response = await axios.post(url, contactData, config)
  return response.data
}


// export const toggleCampaignScheduleStatus = async (campaignId) => {
//   const url = `${CONTACT_APIS.TOGGLE_SCHEDULE_STATUS}`

//   try {
//     const token = localStorage.getItem('token')
//     if (!token) throw new Error('Token not found')

//     const config = {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     }
//     const res = await axios.patch(
//       url,
//       {
//         campaignId,
//       },
//       config,
//     )
//     console.log(res, 'res')

//     const newStatus = res.data?.campaignScheduleStatus
//     return newStatus
//   } catch (error) {
//     console.error('Error toggling campaign status:', error)
//   }
// }
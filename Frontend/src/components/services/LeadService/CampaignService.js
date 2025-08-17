import { CAMPAIGN_APIS } from '../APIURL/Apis'
import axios from 'axios'
import { GoogleGenAI } from '@google/genai'
import { fetchingAboutBusiness } from '../BlogTopicApi'
import { getProductService } from '../onBoarding/businessProfileApi'

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

export const saveCampaignName = async (campaignName) => {
  const url = `${CAMPAIGN_APIS.SAVE_CAMPAIGN_NAME}`

  const token = localStorage.getItem('token')
  if (!token) throw new Error('Token not found')

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }

  const response = await axios.post(url, { campaignName }, config)
  return response.data
}

export const saveEmailSubject = async (campaignId, emailSubject) => {
  const url = `${CAMPAIGN_APIS.SAVE_EMAIL_SUBJECT}`

  const token = localStorage.getItem('token')
  if (!token) throw new Error('Token not found')

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }

  const response = await axios.put(url, { campaignId, emailSubject }, config)
  return response.data
}

export const savePrompt = async (campaignId, prompt) => {
  const url = `${CAMPAIGN_APIS.SAVE_LEAD_AI_PROMPT}`

  const token = localStorage.getItem('token')
  if (!token) throw new Error('Token not found')

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }

  const response = await axios.put(url, { campaignId, prompt }, config)
  return response.data
}

export const fetchCampaigns = async () => {
  const url = `${CAMPAIGN_APIS.FETCH_CAMPAIGNS}`

  const token = localStorage.getItem('token')
  if (!token) throw new Error('Token not found')

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
  const response = await axios.get(url, config)
  return response.data.data
}

export const getCampaign = async (campaignId) => {
  const url = `${CAMPAIGN_APIS.GET_CAMPAIGN_PROMPT}/${campaignId}`
  const token = localStorage.getItem('token')
  if (!token) throw new Error('Token not found')

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
  const response = await axios.get(url, config)

  return response.data
}

// generate Email template using gemini

export const generateEmailTemplate = async (campaignId) => {
  try {
    const { companyName, aboutBusiness } = await fetchingAboutBusiness()
    const productsAndServices = await getProductService()

    const emailTemplatePrompt = `Craft a professional and persuasive HTML outreach email from ${companyName} and ${aboutBusiness} to potential clients. 
    The email's objective is to introduce our company and its core business, providing a concise overview of our ${productsAndServices} and their benefits.
     The call to action should offer a brief call or demo. Adopt a warm, confident, and business-focused tone appropriate for initial client engagement."
 `

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: [{ role: 'user', parts: [{ text: emailTemplatePrompt }] }],
    })
    const resultText = response?.candidates?.[0]?.content?.parts?.[0]?.text

    if (resultText) {
      await saveEmailTemplate(campaignId, resultText)
      return resultText
    }
  } catch (error) {
    console.error('Error generating email template from Gemini API:', error.message)
  }
}

export const saveEmailTemplate = async (campaignId, emailTemplate) => {
  const url = `${CAMPAIGN_APIS.SAVE_EMAIL_TEMPLATE}`

  const token = localStorage.getItem('token')
  if (!token) throw new Error('Token not found')

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
  const response = await axios.put(url, { campaignId, emailTemplate }, config)
  return response.data
}

export const getCampaignsAndFolderContact = async () => {
  const url = `${CAMPAIGN_APIS.GET_CAMPAIGN_CONTACTS}`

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

export const updateCampaignRecipients = async (campaignId, campaignRecipientsLists) => {
  const url = `${CAMPAIGN_APIS.SAVE_CAMPAIGN_RECIPIENTS}/${campaignId}/recipients`

  const token = localStorage.getItem('token')
  if (!token) throw new Error('Token not found')

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
  const response = await axios.put(
    url,
    {
      campaignRecipientsLists,
    },
    config,
  )
  return response.data
}


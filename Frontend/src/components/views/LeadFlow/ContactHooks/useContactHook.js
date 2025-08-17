import React, { useState, useEffect } from 'react'
import {
  savePrompt,
  getCampaignsAndFolderContact,
} from '../../../services/LeadService/CampaignService'

export const useContactHook = () => {
  const [lists, setLists] = useState([])

  const fetchAllContact = async () => {
    try {
      const response = await getCampaignsAndFolderContact()
      const folders = response.folders || []
      const allLists = folders.map((item, index) => ({
        listName: item.folderName,
        id: index + 1,
        folder: item.folderName || 'No folder',
        contactsCount: item.contacts?.length || 0,
        contacts: item.contacts || [],
      }))
      setLists(allLists)
    } catch (error) {}
  }

  useEffect(() => {
    fetchAllContact()
  }, [])

  return { lists, setLists }
}

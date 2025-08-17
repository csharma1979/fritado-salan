import { useState, useEffect } from 'react'
import {
  saveAndUpdateBusinessProfile,
  getAboutBusinessProfile,
  getLocation,
  deleteEachLocation,
  updateEachLocation,
  addNewLocation,
  updateIndustryType,
  saveBusinessLocation, //updated one
  deleteBusinessLocation,
  editBusinessLocation,
  addTargetNiche,
  deleteTargetNiche,
  editTargetNiche,
} from '../../../services/onBoarding/businessProfileApi'

const useBusinessProfile = () => {
  const [companyName, setCompanyName] = useState('')
  const [aboutBusiness, setAboutBusiness] = useState('')
  const [industryType, setIndustryType] = useState('')
  const [targetAudience, setTargetAudience] = useState([])
  const [location, setLocation] = useState([])
  const [targetNiche, setTargetNiche] = useState([])

  const loadFromLocalStorage = () => {
    setCompanyName(localStorage.getItem('companyName') || '')
    setAboutBusiness(localStorage.getItem('aboutBusiness') || '')
    setIndustryType(localStorage.getItem('industryType') || '')
  }

  useEffect(() => {
    loadFromLocalStorage()
    fetchBusinessProfile()
  }, [])

  //
  const fetchBusinessProfile = async () => {
    const data = await getAboutBusinessProfile(localStorage.getItem('token'))
   
    if (data) {
      setCompanyName(data.companyName)
      setAboutBusiness(data.aboutBusiness)
      setIndustryType(data.industryType)
      setTargetAudience(data.targetAudience)
      setLocation(data.location)
      setTargetNiche(data.targetNiche)
    }
  }

  //
  const saveProfile = async () => {
    const token = localStorage.getItem('token')
    await saveAndUpdateBusinessProfile(companyName, aboutBusiness, token)
  }

  //tO BE DELETE SOON
  // const fetchLocation = async () => {
  //   const locationData = await getLocation()
  //   setLocation(locationData)
  // }

  const handleAddNiche = async (niche) => {
    try {
      await addTargetNiche(niche)
      setTargetNiche((prev) => [...prev, niche])
    } catch (error) {
      console.error('Error adding niche:', error)
    }
  }

  const handleDeleteNiche = async (niche) => {
    try {
      await deleteTargetNiche(niche)
      setTargetNiche((prev) => prev.filter((item) => item !== niche))
    } catch (error) {
      console.error('Error deleting niche:', error)
    }
  }

  const handleEditNiche = async (oldNiche, newNiche) => {
    try {
      await editTargetNiche(oldNiche, newNiche)
      const updatedNiche = targetNiche.map((n) => (n === oldNiche ? newNiche : n))
      setTargetNiche(updatedNiche)
    } catch (error) {
      console.error('Error editing niche:', error)
    }
  }

  //
  const addLocation = async (locationName) => {
    await saveBusinessLocation(locationName)
    setLocation((prev) => [...prev, locationName])
  }

  //
  const deleteLocation = async (loc) => {
    await deleteBusinessLocation(loc)
    const updatedLocationsName = location.filter((item) => item !== loc)
    setLocation(updatedLocationsName)
  }

  const updateLocation = async (oldLocation, newLocation) => {
    try {
      await editBusinessLocation(oldLocation, newLocation)
      const updatedLocations = location.map((loc) => (loc === oldLocation ? newLocation : loc))
      setLocation(updatedLocations)
    } catch (error) {
      console.error('Error updating location:', error)
    }
  }

  //
  // const updateLocation = async (oldLocation, newLocation) => {
  //   try {
  //     await updateEachLocation(oldLocation, newLocation)

  //     // Update the location in the state directly
  //     const updatedLocations = location.map((loc) => (loc === oldLocation ? newLocation : loc))
  //     setLocation(updatedLocations)
  //   } catch (error) {
  //     console.error('Error updating location:', error)
  //   }
  // }

  const handleUpdateIndustry = async () => {
    try {
      const updatedData = await updateIndustryType(industryType)
      setIndustryType(updatedData.data.industryType)
    } catch (error) {
      console.error('Failed to update industry type:', error.message || error)
    }
  }

  return {
    companyName,
    setCompanyName,
    aboutBusiness,
    setAboutBusiness,
    industryType,
    setIndustryType,
    saveProfile,
    location,
    targetAudience,
    setTargetAudience,
    targetNiche,
    setTargetNiche,
    // fetchLocation,
    addLocation,
    deleteLocation,
    updateLocation,
    handleAddNiche,
    handleDeleteNiche,
    handleEditNiche,
    handleUpdateIndustry,
  }
}

export default useBusinessProfile

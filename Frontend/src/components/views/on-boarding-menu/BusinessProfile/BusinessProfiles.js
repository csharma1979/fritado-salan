import React, { useState } from 'react'
import OnBoardingMenu from '../OnBoardingMenu'
import CompanyProfileForm from './CompanyProfileForm'
import IndustryForm from './IndustryForm'
import LocationList from './LocationList'
import AddModal from '../AddModal'
import { industryOptions } from '../../data/industryTypeData'
import useBusinessProfile from '../onBoardingCustomHook/useBusinessProfile'
import TargetAudience from './TargetAudience'
import TargetNiche from './TargetNiche'

const BusinessProfiles = () => {
  console.log("Business profile page is coming")
  const {
    companyName,
    setCompanyName,
    aboutBusiness,
    setAboutBusiness,
    industryType,
    setIndustryType,
    location,
    targetNiche,
    setTargetNiche,
    targetAudience,
    fetchLocation,
    saveProfile,
    addLocation,
    deleteLocation,
    updateLocation,
    handleAddNiche,
    handleDeleteNiche,
    handleEditNiche,
    handleUpdateIndustry,
  } = useBusinessProfile()

  const [showModal, setShowModal] = useState(false)
  const [modalMode, setModalMode] = useState('service')

  const closeModal = () => {
    setShowModal(false)
  }

  const handleModalOpen = (mode) => {
    setModalMode(mode)
    setShowModal(true)
  }

  return (
    <div className="container-fluid">
      <OnBoardingMenu />
      <div className="container">
        <div className="page-height bg-white p-4">
          <div className="col-12 grid-margin stretch-card">
            <CompanyProfileForm
              companyName={companyName}
              setCompanyName={setCompanyName}
              aboutBusiness={aboutBusiness}
              setAboutBusiness={setAboutBusiness}
              saveProfile={saveProfile}
            />
          </div>
          <div className="col-12 grid-margin stretch-card mt-4">
            <IndustryForm
              industryType={industryType}
              setIndustryType={setIndustryType}
              industryOptions={industryOptions}
              handleUpdateIndustry={handleUpdateIndustry}
            />
          </div>
          <div className="col-12 grid-margin stretch-card mt-4">
            <LocationList
              locations={location}
              addLocation={addLocation}
              deleteLocation={deleteLocation}
              updateLocation={updateLocation}
              handleModalOpen={handleModalOpen}
            />
          </div>
          <div className="col-12 grid-margin stretch-card mt-4">
            <TargetAudience targetAudience={targetAudience} />
          </div>
          <div className="col-12 grid-margin stretch-card mt-4">
            <TargetNiche
              targetNiche={targetNiche}
              handleAddNiche={handleAddNiche}
              handleDeleteNiche={handleDeleteNiche}
              handleEditNiche={handleEditNiche}
              handleModalOpen={handleModalOpen}
            />
          </div>
        </div>
      </div>
      {showModal && (
        <div className="modal-overlay">
          <div className="">
            <AddModal closeModal={closeModal} mode={modalMode} handleAddLocation={addLocation} handleAddNiche={handleAddNiche}/>
          </div>
        </div>
      )}
    </div>
  )
}

export default BusinessProfiles

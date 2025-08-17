import React, { useState } from 'react'
import { RxCross2 } from 'react-icons/rx'
import useBusinessProfile from '../onBoardingCustomHook/useBusinessProfile'

const LocationList = ({
  locations,
  addLocation,
  deleteLocation,
  updateLocation,
  handleModalOpen,
}) => {
  const [editableLocationIndex, setEditableLocationIndex] = useState(null)
  const [newLocationValue, setNewLocationValue] = useState('')
  // const { updateLocation, setLocation } = useBusinessProfile()
  console.log("LocationList is coming")

  const handleLocationEdit = (index) => {
    setEditableLocationIndex(index)
    setNewLocationValue(locations[index])
  }

  const handleLocationChange = (e) => {
    setNewLocationValue(e.target.value)
  }

  const handleLocationKeyPress = (e, index) => {
    if (e.key === 'Enter') {
      saveandUpdateLocation(index)
    }
  }

  const saveandUpdateLocation = async (index) => {
    const oldLocation = locations[index]
    const newLocation = newLocationValue

    if (oldLocation !== newLocation) {
      await updateLocation(oldLocation, newLocation) // Update in the backend

      // Update the location in the UI immediately
      const updatedLocations = [...locations]
      updatedLocations[index] = newLocation // Replace the old location with the new one

      setLocation(updatedLocations) // Update the local state with the modified array
      setEditableLocationIndex(null) // Exit editing mode
    }
  }

  return (
    <div className="cardd  m-3 p-3 inside-page-bg flex-grow-1 border rounded ">
      <div className="card-bodyy">
        <h4 className="card-title mb-2">Location</h4>
        <p className="card-description">
          Fritado can autonomously generate content focused on your business's location.
        </p>
        <div className="d-flex flex-wrap gap-3 align-items-start">
          {Array.isArray(locations) &&
            locations.map((loc, index) => (
              <div
                key={index}
                className="border bg-white d-inline-flex align-items-center px-3 py-2 position-relative flex-grow-1 flex-basis-0"
              >
                {editableLocationIndex === index ? (
                  <input
                    type="text"
                    value={newLocationValue}
                    // onChange={handleLocationChange}
                    // onKeyDowns={(e) => handleLocationKeyPress(e, index)}
                    // onBlur={() => saveandUpdateLocation(index)}
                    className="form-control"
                    style={{ border: 'none', outline: 'none', backgroundColor: 'transparent' }}
                  />
                ) : (
                  <span
                    className="location-text px-3 py-2"
                    //onClick={() => handleLocationEdit(index)}
                    style={{ border: 'none', outline: 'none', backgroundColor: 'transparent' }}
                  >
                    {loc}
                  </span>
                )}
                <span className="position-absolute top-0 end-0 p-2">
                  <RxCross2 size={20} onClick={() => deleteLocation(loc)} />
                </span>
              </div>
            ))}
        </div>
        <button className="btn-db me-2" onClick={() => handleModalOpen('location')}>
          Add
        </button>
      </div>
    </div>
  )
}

export default LocationList

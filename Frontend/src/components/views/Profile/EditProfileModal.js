import React, { useRef, useState } from 'react'
import { FaRegUserCircle, FaPen } from 'react-icons/fa'
import { IoMdClose } from 'react-icons/io'
import { useDispatch } from 'react-redux'
import { updateUserProfile } from '../../../slice/authSlice'
import { TiLockClosedOutline } from 'react-icons/ti'
import { updateUserProfileData } from '../../services/Auth/AuthApi'

const MAX_IMAGE_SIZE_MB = 1

const EditProfileModal = ({ user, onClose }) => {
  const dispatch = useDispatch()
  const [formData, setFormData] = useState({
    firstname: user.firstname || '',
    lastname: user.lastname || '',
    email: user.email || '',
    contactNumber: user.contactNumber || '',
    profilePicture: user.profilePicture || '',
    country: user.countryCode || '',
    region: user.region || '',
    city: user.city || '',
  })

  const fileInputRef = useRef(null)

  const closeModal = (e) => {
    if (fileInputRef.current === e.target || e.target.closest('.close-btn')) {
      onClose()
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleImageClick = () => {
    fileInputRef.current.click()
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]

    if (file) {
      if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
        alert('Image is too large. Please upload a file under 1MB.')
        return
      }
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onloadend = () => {
        setFormData({ ...formData, profilePicture: reader.result })
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const response = await updateUserProfileData(formData)

      if (response.data.success) {
        dispatch(updateUserProfile(response.data.user))
        onClose()
      }
    } catch (err) {
      console.error(err, 'Failed to update profile')
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-wrapper" ref={fileInputRef} onClick={closeModal}></div>
      <div
        className=" modal-box modal-container modal-contentT p- roundedT bgT-white"
        style={{ maxWidth: 500 }}
      >
        <button
          onClick={closeModal}
          className="close-btn position-absolute top-0 end-0 p-3"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>
        <div className="d-flex flex-column justify-content-center p-4">
          <h5>EDIT PROFILE</h5>
          <form onSubmit={handleSubmit}>
            {/* Profile Image */}
            <div className="form-group my-2 d-flex align-items-center gap-2">
              <div className="position-relative">
                {formData?.profilePicture ? (
                  <img
                    src={formData.profilePicture}
                    alt="Preview"
                    style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '1px solid #ccc',
                    }}
                  />
                ) : (
                  <FaRegUserCircle size={60} color="#ccc" />
                )}

                <button
                  type="button"
                  onClick={handleImageClick}
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    backgroundColor: '#fff',
                    border: '1px solid #ccc',
                    borderRadius: '50%',

                    cursor: 'pointer',
                  }}
                >
                  <FaPen size={12} color="#2524249c" />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: 'none' }}
                />
              </div>
            </div>

            {/* Input Fields */}
            <div className="form-group d-flex flex-row gap-2">
              <input
                type="text"
                name="firstname"
                value={formData?.firstname}
                onChange={handleChange}
                className="form-control"
                placeholder="First Name"
              />
              <input
                type="text"
                name="lastname"
                value={formData?.lastname}
                onChange={handleChange}
                className="form-control"
                placeholder="Last Name"
              />
            </div>

            <div className="form-group ">
              <input
                type="email"
                name="email"
                value={formData?.email}
                className="form-control"
                readOnly
              />
            </div>
            <div className="form-group ">
              <input
                type="text"
                name="contactNumber"
                value={formData?.contactNumber}
                onChange={handleChange}
                className="form-control"
                placeholder="Contact Number"
              />
            </div>
            <div className="form-group ">
              <input
                type="text"
                name="country"
                value={formData?.country}
                onChange={handleChange}
                className="form-control"
                placeholder="Country"
              />
            </div>

            <div className="form-group d-flex flex-row gap-2">
              <input
                type="text"
                name="region"
                value={formData?.region}
                onChange={handleChange}
                className="form-control"
                placeholder="Region"
              />
              <input
                type="text"
                name="city"
                value={formData?.city}
                onChange={handleChange}
                className="form-control"
                placeholder="City"
              />
            </div>

            <button type="submit" className="mt-0 btn-db">
              Save
            </button>
          </form>
        </div>
        <div className="modal-footer">
          <TiLockClosedOutline size={18} />
          This window is secured with 256 bit encryption
        </div>
      </div>
    </div>
  )
}

export default EditProfileModal

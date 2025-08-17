import React, { useState, useRef } from 'react'
import { IoMdClose } from 'react-icons/io'
import { changePassword } from '../../services/Auth/AuthApi'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { TiLockClosedOutline } from 'react-icons/ti'

const ChangePsswordModal = ({ OncloseModal }) => {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  // State for password visibility
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const modalRef = useRef()

  const [criteriaMet, setCriteriaMet] = useState({
    minLength: false,
    hasUppercase: false,
    hasLowercase: false,
    hasNumber: false,
    hasSpecialChar: false,
  })
  const closeModal = (e) => {
    if (modalRef.current === e.target || e.target.closest('.close-btn')) {
      OncloseModal()
    }
  }

  // Function to check password criteria
  const checkPasswordCriteria = (password) => {
    return {
      minLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /\d/.test(password),
      hasSpecialChar: /[!@#$%^&*()_+{}[\]:;<>,.?/~\\-]/.test(password),
    }
  }

  const handleNewPasswordChange = (e) => {
    const value = e.target.value
    setNewPassword(value)
    setCriteriaMet(checkPasswordCriteria(value))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setLoading(true)

    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirm password do not match')
      setLoading(false)
      return
    }

    try {
      const response = await changePassword(currentPassword, newPassword, confirmPassword)
      if (response.status === 200) {
        setSuccessMessage('Password updated successfully')
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Error updating password')
    } finally {
      setLoading(false)
    }
  }
  const toggleCurrentPassword = () => {
    setShowCurrentPassword(!showCurrentPassword)
  }
  const toggleConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword)
  }
  const toggleNewPassword = () => {
    setShowNewPassword(!showNewPassword)
  }

  return (
    <div className="modal-overlay">
      <div className="modal-wrapper" ref={modalRef} onClick={closeModal}></div>
      <div className="modal-box  modal-container ">
        <button
          onClick={closeModal}
          className="close-btn position-absolute top-0 end-0 p-3"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>
        <div className="d-flex flex-row justify-content-between gap-4 p-4">
          <div>
            <h5>CHANGE YOUR ACCOUNT PASSOWRD</h5>
            <form onSubmit={handleSubmit} className="mt-3">
              <div className="form-group">
                <input
                  required
                  type={showCurrentPassword ? 'text' : 'password'}
                  placeholder="Enter your current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  name="currentPassword"
                  className="form-control form-control-lg"
                />
                <span
                  onClick={toggleCurrentPassword}
                  className="position-absolute top-50 end-0 translate-middle-y me-3"
                  style={{ cursor: 'pointer' }}
                >
                  {!showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
              <div className="form-group">
                <input
                  required
                  type={showNewPassword ? 'text' : 'password'}
                  placeholder="Enter a new password"
                  name="newPaswword"
                  value={newPassword}
                  onChange={handleNewPasswordChange}
                  className="form-control form-control-lg"
                />
                <span
                  onClick={toggleNewPassword}
                  className="position-absolute top-50 end-0 translate-middle-y me-3"
                  style={{ cursor: 'pointer' }}
                >
                  {!showNewPassword ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
              <div className="form-group">
                <input
                  required
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Re-enter the password"
                  name="confirmPassword"
                  className="form-control form-control-lg"
                  // className="ip-style border rounded my-2 p-4"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <span
                  onClick={toggleConfirmPassword}
                  className="position-absolute top-50 end-0 translate-middle-y me-3"
                  style={{ cursor: 'pointer' }}
                >
                  {!showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
              {errorMessage && <p className="text-danger">{errorMessage}</p>}
              {successMessage && <p className="text-success">{successMessage}</p>}
              <button className="btn-db" type="submit" disabled={loading}>
                {' '}
                {loading ? 'Saving...' : 'Save'}
              </button>
            </form>
          </div>
          <div>
            <div className="position-relative" style={{ top: '3rem' }}>
              <span>Your password must have:</span>
              <ul className="text-danger">
                <li style={{ color: criteriaMet.minLength ? 'green' : 'red' }}>
                  More than 8 characters
                </li>
                <li style={{ color: criteriaMet.hasUppercase ? 'green' : 'red' }}>
                  Uppercase characters (A-Z)
                </li>
                <li style={{ color: criteriaMet.hasLowercase ? 'green' : 'red' }}>
                  Lowercase characters (a-z)
                </li>
                <li style={{ color: criteriaMet.hasNumber ? 'green' : 'red' }}>Numbers (0-9)</li>
                <li style={{ color: criteriaMet.hasSpecialChar ? 'green' : 'red' }}>
                  Special characters (~*!@$#%_+.?:,{})
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <TiLockClosedOutline size={18} />
          This window is secured with 256 bit encryption
        </div>
      </div>
    </div>
  )
}

export default ChangePsswordModal

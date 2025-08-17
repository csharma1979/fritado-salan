import React, { useState, useRef } from 'react'
import { IoMdClose } from 'react-icons/io'
import OtpInput from 'react-otp-input'
import { saveSceurityPin } from '../../services/Auth/AuthApi'
import { TiLockClosedOutline } from 'react-icons/ti'
import { useDispatch } from 'react-redux'
import { updateUserProfile } from '../../../slice/authSlice'

const ChangeSecurityModal = ({ OncloseModal }) => {
  const dispatch = useDispatch()
  const [pin, setPin] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const modalRef = useRef()

  const closeModal = (e) => {
    if (modalRef.current === e.target || e.target.closest('.close-btn')) {
      OncloseModal()
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (pin.length !== 4) {
      setError('PIN must be 4 digits')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await saveSceurityPin(Number(pin))
      console.log(response , "sp")
       dispatch(updateUserProfile(response.data.user))
      OncloseModal()
    } catch (err) {
      console.log(err)
      setError('Failed to update Security PIN')
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="modal-overlay">
      <div className="modal-wrapper" ref={modalRef} onClick={closeModal}></div>
      <div className="modal-box modal-container">
        <button
          onClick={closeModal}
          className="close-btn position-absolute top-0 end-0 p-3"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>
        <div className="d-flex flex-row justify-content-between gap-4 p-4">
          <div>
            <h5>VIEW/CHANGE YOUR SECURITY PIN</h5>
            <form className="" onSubmit={handleSubmit}>
              <label htmlFor="securityPin">Your pin</label>
              <OtpInput
                id="securityPin"
                numInputs={4}
                value={pin}
                onChange={setPin}
                renderInput={(props) => (
                  <input
                    {...props}
                    placeholder="-"
                    className="w-100 me-2 border text-center"
                    style={{ maxWidth: '50px' }}
                  />
                )}
              />
              {error && <p className="text-danger mt-2">{error}</p>}

              <button type="submit" className="btn-db">
                {' '}
                {loading ? 'Saving...' : 'SAVE'}
              </button>
            </form>
          </div>
          <div>
            <p className="text-justify text-wrap security-right-text">
              A Personal Identification Number (PIN)
              <br />
              is needed to verify your identity and prevent unauthorized access to your account.
            </p>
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

export default ChangeSecurityModal

import React, { useState, useEffect, useRef } from 'react'
import { getUserDetails } from '../../services/Auth/AuthApi'
import { IoMdClose } from 'react-icons/io'
import { TiLockClosedOutline } from 'react-icons/ti'
import axios from 'axios'
import { toast } from 'react-hot-toast'

const HelpCenterMessageModal = ({ closeModal }) => {
  const modalRef = useRef()
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSendMessage = async () => {
    setLoading(true)
    try {
      const userDetails = await getUserDetails()

      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}/api/send-help-center-message`,
        {
          message,
          user: {
            firstname: userDetails.firstname,
            lastname: userDetails.lastname,
            email: userDetails.email,
            userId: userDetails.userId,
          },
        },
      )

      setMessage('')
      toast.success('Message send successfully')
      closeModal()
    } catch (error) {
      console.error('Error sending message:', error)
      toast.error('Error sending message.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-wrapper" ref={modalRef}>
      <div className="modal-box modal-container " ref={modalRef}>
        <button
          onClick={closeModal}
          className="close-btn position-absolute top-0 end-0 p-3"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>

        <div className=" d-flex flex-column p-4">
          <h5 className="">
            Need assistance? We're here to help! Contact our support team anytime, 24/7, for quick
            and effective solutions.
          </h5>
          <div className="position-relative">
            <textarea
              type="text"
              rows="4"
              placeholder="Your message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="px-3 py-2 mt-2 border rounded  w-100"
            />
          </div>

          <button className="btn-db " onClick={handleSendMessage} disabled={loading}>
            {loading ? 'Sending...' : ' Send Message'}
          </button>
        </div>
        <div className="modal-footer border-bottom-rounded">
          <TiLockClosedOutline size={18} />
          This window is secured with 256 bit encryption
        </div>
      </div>
    </div>
  )
}

export default HelpCenterMessageModal

import React, { useEffect, useRef } from 'react'
import { IoMdClose } from 'react-icons/io'
import { TiLockClosedOutline } from 'react-icons/ti'
import { useNavigate } from 'react-router-dom'
import { formatDate } from '../../../services/formatDate'

const PaymentModal = ({ isOpen, onClose, paymentDetails, userDetails }) => {
  const modalRef = useRef()
  const navigate = useNavigate()

  const closeModal = (e) => {
    if (modalRef.current === e.target || e.target.closest('.close-btn')) {
      onClose()
    }
  }

  const goToBillingPlan = () => {
    onClose()
    navigate('/select-subscription')
  }

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflowY = 'hidden'
    } else {
      document.body.style.overflowY = 'scroll'
    }
    return () => {
      document.body.style.overflowY = 'scroll'
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="modal-wrapper" onClick={closeModal}>
      <div className="modal-box modal-container " ref={modalRef}>
        <button
          onClick={onClose}
          className="close-btn position-absolute top-0 end-0 p-3"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>

        <div className=" d-flex flex-column p-4">
          {userDetails.accountStatus === 'Inactive' ? (
            <h4 className="mb-0 me-2">
              <strong>
                Your {paymentDetails?.packageName} Plan expired due to payment failure.{' '}
              </strong>
              <br /> Please update your details to renew and restore premium access.
            </h4>
          ) : (
            <h4 className="mb-0 me-2">
              <strong>
                {' '}
                Your {paymentDetails?.packageName} Plan expire on{' '}
                {formatDate(paymentDetails?.paymentDueDate)}.{' '}
              </strong>
              <br />
              Renew or upgrade before then to avoid service interruptions.
            </h4>
          )}
         

          <div className="d-flex justify-content-center ">
            <button className="btn-db " onClick={goToBillingPlan}>
              Select plan & pay
            </button>
          </div>
        </div>
        <div className="modal-footer border-bottom-rounded">
          <TiLockClosedOutline size={18} />
          This window is secured with 256 bit encryption
        </div>
      </div>
    </div>
  )
}

export default PaymentModal

import React, { useRef, useState } from 'react'
import axios from 'axios'
import { IoMdClose } from 'react-icons/io'
import { COUPAN_MANAGER } from '../../../services/APIURL/Apis'

const CoupanValidityModal = ({
  couponCode,
  setCouponCode,
  setDiscountAmount,
  setFinalAmount,
  packagePrice,
  closeModal,
}) => {
  const modalRef = useRef(null)
  const [error, setError] = useState('')

  const applyCoupon = async () => {
    try {
      const response = await axios.post(`${COUPAN_MANAGER.VALIDATE_COUPON}`, {
        code: couponCode,
      })

      let { discountAmount, isPercentage } = response.data

      if (typeof discountAmount === 'string' && discountAmount.includes('%')) {
        discountAmount = parseFloat(discountAmount.replace('%', ''))
      } else {
        discountAmount = parseFloat(discountAmount)
      }

      if (isPercentage) {
        const calculatedDiscount = (parseFloat(packagePrice) * discountAmount) / 100
        setDiscountAmount(calculatedDiscount)
        setFinalAmount(parseFloat(packagePrice) - calculatedDiscount)
      } else {
        setDiscountAmount(discountAmount)
        setFinalAmount(parseFloat(packagePrice) - discountAmount)
      }

      closeModal()
    } catch (error) {
      console.log(error, 'error while validating coupon')
      setError('This coupon code is invalid or expired.')
      setDiscountAmount(0)
      setFinalAmount(parseFloat(packagePrice))
    }
  }

  return (
    <div>
      <div className="modal-wrapper" ref={modalRef} onClick={closeModal}></div>
      <div className="modal-box modal-container">
        <button
          onClick={closeModal}
          className="close-btn position-absolute top-0 end-0 p-3"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>
        <div className="d-flex flex-column justify-content-center gap-4 p-4">
          <div>
            <h5>ENTER COUPON CODE</h5>

            <input
              type="text"
              placeholder="Enter coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="form-control form-control-lg"
            />
            {error && <p className="text-danger mt-2">{error}</p>}

            <button type="submit" className="btn-db" onClick={applyCoupon}>
              Apply Coupon
            </button>
          </div>
        </div>

        <div className="modal-footer">This window is secured with 256-bit encryption</div>
      </div>
    </div>
  )
}

export default CoupanValidityModal

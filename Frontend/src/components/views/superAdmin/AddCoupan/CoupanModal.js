import React, { useState } from 'react'

const CouponModal = ({ show, onClose, onSave }) => {
  const [coupon, setCoupon] = useState({
    code: '',
    discountAmount: '',
    startDate: '',
    expiryDate: '',
  })

  // Handle Input Changes
  const handleChange = (e) => {
    setCoupon({ ...coupon, [e.target.name]: e.target.value })
  }

  // Handle Form Submission
  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(coupon) // Send coupon data to parent
    setCoupon({ code: '', discountAmount: '', startDate: '', expiryDate: '' }) // Reset form
  }

  if (!show) return null // Hide modal when `show` is false

  return (
    <div className="modal fade show d-block" style={{ background: 'rgba(0, 0, 0, 0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Add New Coupon</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Coupon Code</label>
                <input
                  type="text"
                  name="code"
                  value={coupon.code}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Discount Amount</label>
                <input
                  type="text"
                  name="discountAmount"
                  value={coupon.discountAmount}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={coupon.startDate}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Expiry Date</label>
                <input
                  type="date"
                  name="expiryDate"
                  value={coupon.expiryDate}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Add Coupon
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CouponModal

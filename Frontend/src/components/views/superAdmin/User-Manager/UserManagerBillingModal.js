import React, { useState } from 'react'

const UserManagerBillingModal = ({ userData, onCloseModal, onUpdateBillingPlan }) => {
  const [selectedPackage, setSelectedPackage] = useState(userData.Plan)

  const handleSave = () => {
    onUpdateBillingPlan(userData.billingAndPlans[0]?._id, userData._id, selectedPackage)
    onCloseModal()
  }
  return (
    <div className="modal-content">
      <div className="modal-header">
        <h5 className="modal-title">Update Plan</h5>
        <button type="button" className="btn-close" onClick={onCloseModal}></button>
      </div>
      <div className="modal-body">
        <form className="p-3">
          <div className="row mb-3">
            <div className="col">
              <label htmlFor="userId" className="form-label">
                UserId
              </label>
              <input
                type="text"
                className="form-control"
                id="userId"
                readOnly
                value={userData.userId}
              />
            </div>
            <div className="col">
              <label htmlFor="userName" className="form-label">
                User Name
              </label>
              <input
                type="text"
                className="form-control"
                id="userName"
                value={`${userData.firstname} ${userData.lastname}`}
                readOnly
              />
            </div>
            <div className="col">
              <label htmlFor="userEmail" className="form-label">
                Email
              </label>
              <input
                type="email"
                className="form-control"
                id="userEmail"
                value={userData.email}
                readOnly
              />
            </div>
          </div>
          <div className="row mb-3 align-items-center">
            <div className="col" style={{ marginTop: '3.5rem' }}>
              <label htmlFor="planDetails" className="form-label">
                Plan Details
              </label>
              <select
                className="form-control"
                id="planDetails"
                value={selectedPackage}
                onChange={(e) => setSelectedPackage(e.target.value)}
                required
              >
                <option value="Basic">Basic</option>
                <option value="Standard">Standard</option>
                <option value="Premium">Premium</option>
              </select>
            </div>
          </div>
        </form>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-primary" onClick={handleSave}>
          Save
        </button>
      </div>
    </div>
  )
}

export default UserManagerBillingModal

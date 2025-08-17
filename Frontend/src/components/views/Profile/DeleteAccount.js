import React, { useState } from 'react'
import { ImCancelCircle } from 'react-icons/im'
import BillingModelBox from '../../views/BillingsAndPlans/BillingModelBox'

const DeleteAccount = () => {
  const [showSubscriptionModal, setSubscriptionShowModal] = useState(false)
  const closeModel = () => {
    return setSubscriptionShowModal(false)
  }
  return (
    <div className="inside-page-bg   border rounded  m-3">
      <div className="d-flex flex-column p-3">
        <h6 className="fw-semibold">
          {' '}
          <ImCancelCircle className="text-danger me-1" size={22} /> Delete account{' '}
        </h6>

        <p>
          Deleting your account will permanently remove all your data, and this action cannot be
          undone. If you're sure, please confirm by clicking the button below.
        </p>

        <button className="btn-db bg-danger" onClick={() => setSubscriptionShowModal(true)}>
          Delete my account
        </button>
      </div>
      {showSubscriptionModal && (
        <div className="modal-overlay" onClick={closeModel}>
          <div className="">
            <BillingModelBox closeModel={closeModel} />
          </div>
        </div>
      )}
    </div>
  )
}

export default DeleteAccount

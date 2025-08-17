import React from 'react'
import { Modal, Button } from 'react-bootstrap'
import PaypalButton from '../BillingsAndPlans/Plans/PaypalButton'

const UpgradePlanModal = ({
  show,
  handleClose,
  handleShowPayment,
  showPayPal,
  userId,
  handlePaymentSuccess,
}) => {
  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Upgrade Required</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>
          Upgrade to <strong>Standard Plan</strong> to unlock scheduling and advanced delivery
          features.
        </p>
        {!showPayPal && (
          <Button variant="primary" onClick={handleShowPayment}>
            Upgrade Now
          </Button>
        )}
        {showPayPal && (
          <div className="d-flex justify-content-center mt-3">
            <PaypalButton
              amount={49.99}
              packageName="Standard"
              userId={userId}
              couponCode=""
              onSuccess={handlePaymentSuccess}
            />
          </div>
        )}
      </Modal.Body>
    </Modal>
  )
}

export default UpgradePlanModal

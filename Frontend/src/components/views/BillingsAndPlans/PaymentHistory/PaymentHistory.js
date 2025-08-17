import React, { useEffect, useState, useMemo } from 'react'
import { HiDotsVertical } from 'react-icons/hi'
import { formatDate } from '../../../services/formatDate'
import { Link } from 'react-router-dom'
import usePaymentData from '../PaymentCustomHooks/usePaymentData'
import BillingPlans from '../BillingPlans'

const PaymentHistory = () => {
  const { fetchBillingData, paymentDetails, downloadInvoice } = usePaymentData()
  const [data, setData] = useState([])
  const [showDropdown, setShowDropdown] = useState(null)


  useEffect(() => {
    const loadData = async () => {
      const paymentData = Array.isArray(paymentDetails)
        ? paymentDetails.sort((a, b) => new Date(b.planStart) - new Date(a.planStart))
        : []

      setData(paymentData)
    }

    loadData()
  }, [paymentDetails])

  const handleDropdownToggle = (index, e) => {
    e.stopPropagation()
    setShowDropdown(showDropdown === index ? null : index)
  }

  return (
    <div className="container-fluid">
      <BillingPlans />

      {!data.length ? (
        <div className="container">
          <div className="d-flex flex-column align-items-center justify-content-center page-height">
            <h3>No payments have been made yet.</h3>
            <p className="text-center">Complete a transaction to see the details here!</p>
            <Link to="https://platform.fritado.com/select-subscription">
              <button className="btn-db">Select Plan</button>{' '}
            </Link>
          </div>
        </div>
      ) : (
        <div className="container">
          <div className="page-height bg-white border p-4">
            <div>
              {data.length ? (
                data.map((payment, index) => (
                  <div
                    key={payment._id}
                    className={`mb-3 p-3 cursor-pointer border rounded shadow-sm payment-item ${index % 2 === 0 ? 'bg-color' : 'bg-white'}`}
                  >
                    <div className="d-flex align-items-center">
                      <div className="d-flex flex-row w-100 justify-content-around">
                        <div>
                          <strong>Plan Start</strong>{' '}
                          <p className="mb-0">{formatDate(payment.planStart)}</p>
                        </div>
                        <div>
                          <strong>Plan End</strong>{' '}
                          <p className="mb-0">{formatDate(payment.paymentDueDate)}</p>
                        </div>
                        <div>
                          <strong>Payment Date</strong>{' '}
                          <p className="mb-0">{formatDate(payment.paymentDate)}</p>
                        </div>
                        <div>
                          <strong>Plan</strong>
                          <p className="mb-0">{payment.planName}</p>
                        </div>
                        <div>
                          <strong>Amount ($)</strong>
                          <p className="mb-0">{payment.paymentAmount}</p>
                        </div>
                      </div>
                      <div className="position-relative">
                        <span onClick={(e) => handleDropdownToggle(index, e)}>
                          <HiDotsVertical />{' '}
                        </span>

                        {showDropdown === index && (
                          <div
                            className="dropdown-menu-box"
                            onClick={() => downloadInvoice(payment._id)}
                          >
                            <span className="dropdown-item-box border rounded ">
                              Download Invoice
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p>Loading...</p>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  )
}

export default PaymentHistory

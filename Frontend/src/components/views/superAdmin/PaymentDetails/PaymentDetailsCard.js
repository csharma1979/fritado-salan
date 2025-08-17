import React, { useState, useMemo } from 'react'
import Pagination from '../../common/Pagination'
import { RiDeleteBin6Fill } from 'react-icons/ri'
import { deleteUserPaymentEntry } from '../../../services/BillingPlans-payment'
import { formatDate } from '../../../services/Subscription/UsermanagerService'

const PaymentDetailsCard = ({ data, headers, icon, heading, onDelete }) => {
  const [currentPage, setCurrentPage] = useState(1)
  const [resultsPerPage, setResultsPerPage] = useState(10)

  const startIndex = (currentPage - 1) * resultsPerPage
  const itemsToShow = data.slice(startIndex, startIndex + resultsPerPage)

  const handleDelete = async (id) => {
    const confirm = window.confirm('Are you sure you want to delete this payment?')
    if (!confirm) return

    try {
      await deleteUserPaymentEntry(id)
      onDelete(id) // Notify parent to update data
    } catch (error) {
      alert('Failed to delete payment. Please try again.')
      console.error('Delete Error:', error)
    }
  }

  const totalPaidAmount = useMemo(() => {
    return data.reduce((sum, item) => {
      const amount = parseFloat(item.paymentAmount || 0)
      return sum + (isNaN(amount) ? 0 : amount)
    }, 0)
  }, [data])

  return (
    <div className="mx-4">
      <div className="d-sm-flex" style={{ marginLeft: '0px', marginBottom: '10px' }}>
        <div className="d-flex flex-row">
          <span className="pe-2">{icon}</span>
          <h1 className="text-dark fw-normal pe-3">{heading}</h1>
        </div>
      </div>

      <div className="container bg-white border my-4">
        <div className="p-4">
          <div className="d-flex flex-row justify-content-between">
            <input
              type="search"
              placeholder="Search"
              className="border border-light-subtle rounded mb-3"
            />
            <div>
              <strong>Total Paid Amount: </strong> ${totalPaidAmount.toFixed(2)}
            </div>
          </div>

          <div className="table-responsive">
            <table className="table border rounded table-bordered">
              <thead>
                <tr>
                  {headers.map((header, index) => (
                    <th key={index}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {itemsToShow.map((item, index) => {
                  const user = item.userInfo || {}

                  return (
                    <tr key={item._id}>
                      <td>{startIndex + index + 1}</td>
                      <td>{item.paymentDate ? formatDate(item.paymentDate) : 'N/A'}</td>
                      <td>{`${user.firstname || 'N/A'} ${user.lastname || ''}`}</td>
                      <td>{user.email || 'N/A'}</td>
                      <td>{user.userId || 'N/A'}</td>
                      <td>{item.planName || 'N/A'}</td>
                      <td>{item.paymentStatus}</td>
                      <td>${item.paymentAmount}</td>
                      <td>{item.payment_id || 'N/A'}</td>
                      <td>
                        <RiDeleteBin6Fill
                          color="red"
                          size={20}
                          style={{ cursor: 'pointer' }}
                          onClick={() => handleDelete(item._id)}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            totalResults={data.length}
            initialResultsPerPage={resultsPerPage}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            onResultsPerPageChange={(newCount) => {
              setResultsPerPage(newCount)
              setCurrentPage(1)
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default PaymentDetailsCard

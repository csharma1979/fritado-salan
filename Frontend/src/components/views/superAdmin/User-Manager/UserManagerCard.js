import React, { useState } from 'react'
import { IoMdAddCircleOutline } from 'react-icons/io'
import { GrStatusGood } from 'react-icons/gr'
import { Link } from 'react-router-dom'
import { PiUserCircleFill } from 'react-icons/pi'
import { formatDate, adminImpersonateUser } from '../../../services/Subscription/UsermanagerService'
import { TiEdit } from 'react-icons/ti'
import { RiDeleteBin6Fill } from 'react-icons/ri'
import { AiFillThunderbolt } from 'react-icons/ai'
import UserManagerBillingModal from './UserManagerBillingModal'
import Pagination from '../../common/Pagination'
import { useDispatch } from 'react-redux'
import { loginUser, userToken } from '../../../../slice/authSlice'
import axios from 'axios'

const UserManagerCard = ({
  data,
  headers,
  icon,
  heading,
  handleDeleteUser,
  handleUpdateBillingPlan,
}) => {
  const dispatch = useDispatch()
  const [currentPage, setCurrentPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [resultsPerPage, setResultsPerPage] = useState(10)

  const onUpdateBillingPlan = async (billingPlanId, userId, packageName) => {
    const result = await handleUpdateBillingPlan(billingPlanId, userId, packageName)
  }

  const handleOpenModal = (user) => {
    setSelectedUser(user)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedUser(null)
  }

  const startIndex = (currentPage - 1) * resultsPerPage
  const endIndex = startIndex + resultsPerPage

  const totalData = data.length
  const itemsToShow = data.slice((currentPage - 1) * resultsPerPage, currentPage * resultsPerPage)

  const impersonateUser = async (userId) => {
    try {
      const response = await adminImpersonateUser(userId)
      const data = response.data

      const { token, user, redirectTo } = response.data

      if (data.success && data.redirectTo) {
        localStorage.setItem('token', token)
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

        dispatch(loginUser(response))

        dispatch(userToken(token))

        const newWindow = window.open('', '_blank')
        newWindow.document.write(`
        <form id="impersonateForm" method="GET" action="${data.redirectTo}">
          <input type="hidden" name="token" value="${data.token}" />
        </form>
        <script>
          document.getElementById('impersonateForm').submit();
        </script>
      `)
      } else {
        alert(data.message || 'Failed to impersonate user.')
      }
    } catch (error) {
      console.error('Impersonation error:', error)
      alert('An error occurred during impersonation.')
    }
  }

  return (
    <div className="mx-4">
      <div className="d-sm-flex " style={{ marginLeft: '0px', marginBottom: '10px' }}>
        <div className="d-flex flex-row">
          <span className="pe-2">{icon}</span>
          <h1 className="text-dark fw-normal pe-3">{heading}</h1>
          <Link to="#">
            <button className="mt-0 border rounded px-2 py-2 align-items-center">
              <span className="pe-2">
                <IoMdAddCircleOutline size={24} />
                Add new
              </span>
            </button>
          </Link>
        </div>
      </div>
      <div className="container bg-white border my-4">
        <div className="p-4">
          <div>
            <input
              type="search"
              placeholder="search"
              className="border border-light-subtle rounded"
            />
          </div>
          <div className="table-responsive">
            <table className="table border rounded table-bordered my-3">
              <thead>
                <tr>
                  {headers.map((header, index) => (
                    <th key={index}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {itemsToShow.map((item, index) => (
                  <tr key={item._id}>
                    <td>{startIndex + index + 1}</td>

                    <td className="text-center">{<PiUserCircleFill size={38} />}</td>
                    <td>{`${item.firstname} ${item.lastname}`}</td>
                    <td>{item.email}</td>
                    <td>{item.contactNumber}</td>
                    <td>
                      {item.countryCode} , {item.region}
                    </td>
                    <td>{item.projects[0]?.domainUrl}</td>
                    <td>{item.userId}</td>
                    <td>{item.billingAndPlans[0]?.packageName}</td>
                    <td>
                      <div className="border rounded-pill px-2 py-1 d-flex justify-content-center">
                        <span className="pe-2 mb-1">
                          <GrStatusGood color={item.accountStatus === 'Active' ? 'green' : 'red'} />
                        </span>
                        {item.accountStatus}
                      </div>
                    </td>
                    <td>{formatDate(item.createdAt)}</td>
                    <td>
                      {/* Display paymentDueDate */}
                      {item.billingAndPlans.map((plan) => (
                        <div key={plan._id}>{formatDate(plan.paymentDueDate)}</div>
                      ))}
                    </td>

                    <td>{formatDate(item.updatedAt)}</td>
                    <td>{item.ip}</td>
                    <td>
                      <div className="d-flex flex-row gap-3">
                        <span
                          className="border rounded-circle p-2 align-items-center  d-flex justify-content-center"
                          onClick={() => handleOpenModal(item)}
                        >
                          <TiEdit color="#ffc107" size={20} />
                        </span>
                        {showModal && (
                          <div
                            className="modal"
                            style={{ display: 'block', backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
                          >
                            <div className="modal-dialog">
                              <div className="modal-content">
                                <UserManagerBillingModal
                                  userData={selectedUser}
                                  onCloseModal={handleCloseModal}
                                  onUpdateBillingPlan={onUpdateBillingPlan}
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        <span
                          className="border rounded-circle p-2 d-flex justify-content-center"
                          // onClick={() => handleDeleteUser(item._id)}
                          onClick={() => {
                            const confirmDelete = window.confirm(
                              'Are you sure you want to delete this user?',
                            )
                            if (confirmDelete) {
                              handleDeleteUser(item._id)
                            }
                          }}
                        >
                          {' '}
                          <RiDeleteBin6Fill color="red" size={20} />
                        </span>
                        <span
                          className="border rounded-circle p-2 d-flex justify-content-center"
                          onClick={() => impersonateUser(item._id)}
                        >
                          {' '}
                          <AiFillThunderbolt color="0D8BF1" size={20} />{' '}
                        </span>
                      </div>
                    </td>
                    {/* <td>{formatDate(item.createdAt)}</td> */}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            totalResults={totalData}
            initialResultsPerPage={resultsPerPage}
            currentPage={currentPage}
            onPageChange={(page) => setCurrentPage(page)}
            onResultsPerPageChange={(newResultsPerPage) => {
              setResultsPerPage(newResultsPerPage)
              setCurrentPage(1)
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default UserManagerCard

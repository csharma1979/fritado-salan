import React, { useState, useEffect } from 'react'
import { IoMdAddCircleOutline } from 'react-icons/io'
import { Link } from 'react-router-dom'
import { getTempUser, formatDate } from '../../../services/Subscription/UsermanagerService'
import { PiUserCircleFill } from 'react-icons/pi'
import { HiOutlineUserGroup } from 'react-icons/hi'
import Pagination from '../../common/Pagination'

const TempUserManager = () => {
  const [tempUser, setTempUser] = useState([])
  const [loading, setLoading] = useState(true) // Start with loading state
  const [resultsPerPage, setResultsPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const startIndex = (currentPage - 1) * resultsPerPage
  const endIndex = startIndex + resultsPerPage

  const headers = ['#', 'Avatar', 'Name', 'Email', 'Registered', 'Last IP']

  useEffect(() => {
    const getTempUserInfo = async () => {
      setLoading(true)
      try {
        const response = await getTempUser() // Await API call
        console.log(response, 'res')
        if (response) {
          setTempUser(response) // Set fetched users
        } else {
          console.warn('No temp users found in API response', response)
        }
      } catch (err) {
        console.error('Error fetching temp users:', err)
      } finally {
        setLoading(false)
      }
    }

    getTempUserInfo()
  }, [])

  const totalData = tempUser.length
  const itemsToShow = tempUser.slice(
    (currentPage - 1) * resultsPerPage,
    currentPage * resultsPerPage,
  )
  return (
    <div className="mx-4">
      {/* Header Section */}
      <div className="d-sm-flex" style={{ marginLeft: '0px', marginBottom: '10px' }}>
        <div className="d-flex flex-row">
          <span className="pe-2">
            <HiOutlineUserGroup size={34} />
          </span>
          <h1 className="text-dark fw-normal pe-3">Temporary Users</h1>
          <Link to="#">
            <button className="mt-0 border rounded px-2 py-2 align-items-center">
              <span className="pe-2">
                <IoMdAddCircleOutline size={24} /> Add New
              </span>
            </button>
          </Link>
        </div>
      </div>

      {/* Table Section */}
      <div className="container bg-white border my-4">
        <div className="p-4">
          {/* Search Bar */}
          <div>
            <input
              type="search"
              placeholder="Search"
              className="border border-light-subtle rounded px-2 py-1"
            />
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="text-center my-3">Loading users...</div>
          ) : (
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
                  {itemsToShow.length > 0 ? (
                    itemsToShow.map((item, index) => (
                      <tr key={item._id}>
                        <td>{index + 1}</td>
                        <td className="text-center">
                          <PiUserCircleFill size={38} />
                        </td>
                        <td>{`${item.firstname} ${item.lastname}`}</td>
                        <td>{item.email}</td>
                        <td>{formatDate(item.createdAt)}</td>
                        <td>{item.ip}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center">
                        No Temporary Users Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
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

export default TempUserManager

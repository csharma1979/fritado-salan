import React, { useState, useEffect } from 'react'
import ConnectOverview from '../ConnectOverview'
import { Link } from 'react-router-dom'
import Pagination from '../../common/Pagination'
import { BiSolidSortAlt } from 'react-icons/bi'
import { RiDeleteBin6Line } from 'react-icons/ri'
import {
  fetchEmailConfigs,
  setActiveEmailConfig,
  deleteEmailConfig,
  deactivateAllConfigs,
} from '../../../services/EmailService/EmailServices'

const EmailSetup = () => {
  const [emailConfigs, setEmailConfigs] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [resultsPerPage, setResultsPerPage] = useState(10)
  const [search, setSearch] = useState('')

  const handleFetch = async () => {
    try {
      const data = await fetchEmailConfigs()

      setEmailConfigs(data)
    } catch (error) {
      console.error('Failed to fetch email configs', error)
    }
  }

  const filteredLeads = emailConfigs.filter((item) =>
    `${item.firstName} ${item.lastName} ${item.email}`.toLowerCase().includes(search.toLowerCase()),
  )
  useEffect(() => {
    handleFetch()
  }, [])

  const handleDelete = async (configId) => {
    if (window.confirm('Are you sure you want to delete this config?')) {
      try {
        const response = await deleteEmailConfig({ configId })
        if (response.success) {
          setEmailConfigs((prevConfigs) => prevConfigs.filter((config) => config._id !== configId))
        } else {
          console.error(response.message || 'Delete failed')
        }
      } catch (error) {
        console.error('Error deleting config:', error)
      }
    }
  }

  const totalLeads = filteredLeads.length
  const paginatedLeads = filteredLeads.slice(
    (currentPage - 1) * resultsPerPage,
    currentPage * resultsPerPage,
  )

  const handleToggleActive = async (configId, isCurrentlyActive) => {
    try {
      if (isCurrentlyActive) {
        // Deactivate all configs
        const response = await deactivateAllConfigs()
        if (response.success) {
          setEmailConfigs((prevConfigs) =>
            prevConfigs.map((config) => ({ ...config, isActive: false })),
          )
        } else {
          console.error(response.message || 'Failed to deactivate all configs')
        }
      } else {
        // Set selected config as active
        const response = await setActiveEmailConfig({ configId })

        if (response && response.success) {
          const updatedConfig = response.config

          setEmailConfigs((prevConfigs) =>
            prevConfigs.map((config) =>
              config._id === updatedConfig._id ? updatedConfig : { ...config, isActive: false },
            ),
          )
        }
      }
    } catch (error) {
      console.error('Error updating config:', error)
    }
  }

  const ToggleSwitch = ({ isChecked, onChange }) => (
    <label className="email-switch">
      <input type="checkbox" checked={isChecked} onChange={onChange} />
      <span className="slider-email"></span>
    </label>
  )

  return (
    <div className="container-fluid">
      <ConnectOverview />
      <div className="container ">
        <div className="page-height border p-4">
          <div className="d-flex flex-row justify-content-between g-3 mb-4">
            <div className="col-md-3">
              <input
                type="text"
                placeholder="Search name or company"
                className="form-control"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="d-flex align-items-center gap-3">
              <Link to="/connect/connect-email/connect-imap-smtp">
                <button className="btn-db"> Add account</button>
              </Link>
            </div>
          </div>
          {/* Header */}
          <div className="  d-flex px-3 py-2 bg-light rounded-top fw-bold text-muted border">
            <div className="col-sno">#</div>
            <div className="col-date d-flex align-items-center gap-2">
              Date
              <BiSolidSortAlt
                className="clickable"
                onClick={() => setSortBy(sortBy === 'latest' ? 'oldest' : 'latest')}
              />
            </div>
            <div className="col-name">Name</div>

            <div className="col-email">Email</div>
            <div className="col-email ps-4">Provider</div>
            <div className="col-status">Active</div>
            <div className="col-action"></div>
          </div>

          <ul className="list-unstyled">
            {paginatedLeads.length > 0 &&
              paginatedLeads.map((item, index) => (
                <li key={item._id} className=" mt-2 border rounded shadow-sm p-3 mb-3 bg-white">
                  <div className="d-flex align-items-center">
                    <div className="col-sno">{(currentPage - 1) * resultsPerPage + index + 1}</div>
                    <div className="col-date">{new Date(item.createdAt).toLocaleDateString()}</div>
                    <div className="col-name">
                      {item.firstName} {item.lastName}
                    </div>
                    <div className="col-email">{item.email}</div>
                    <div className="col-email ps-3">{item.provider}</div>
                    <div className="">
                      <ToggleSwitch
                        isChecked={item.isActive}
                        onChange={() => handleToggleActive(item._id, item.isActive)}
                      />
                    </div>
                    <div className="col-action d-flex align-items-center gap-3">
                      <RiDeleteBin6Line
                        className="text-danger fs-5 clickable"
                        onClick={() => handleDelete(item._id)}
                        title="Delete configuration"
                      />
                    </div>
                  </div>
                </li>
              ))}
          </ul>
          <Pagination
            totalResults={totalLeads}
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

export default EmailSetup

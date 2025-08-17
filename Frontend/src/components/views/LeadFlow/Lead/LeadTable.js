import React, { useState, useEffect } from 'react'
import { BiSolidSortAlt } from 'react-icons/bi'
import { GrPowerReset } from 'react-icons/gr'
import { IconWithTooltip } from '../../Automation/GenericPostComponents/GenericPost'
import { MdOutlineFileDownload } from 'react-icons/md'
import NoConnection from '../../API-Channels/SocialMediaPages/NoConnection'
import PaypalButton from '../../BillingsAndPlans/Plans/PaypalButton'
import { PiCopy } from 'react-icons/pi'
import Pagination from '../../common/Pagination'
import { formatDate } from '../../../services/formatDate'
import { IoIosArrowUp, IoIosArrowDown } from 'react-icons/io'
import { fetchUserLeads } from '../../../services/LeadService/UserLeads'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'


const LeadTable = () => {
  const [leads, setLeads] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [sortBy, setSortBy] = useState('latest')
  const [expandedRow, setExpandedRow] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [resultsPerPage, setResultsPerPage] = useState(10)
  const [copiedRow, setCopiedRow] = useState(null)
  const [loading, setLoading] = useState(true)
   const [showPayPal, setShowPayPal] = useState(false)
   const user = useSelector((state) => state.auth.user)
  const navigate = useNavigate()
  const toggleExpand = (id) => {
    setExpandedRow((prev) => (prev === id ? null : id))
  }

  const handlePaymentSuccess = () => {
    navigate('/billing-and-plan')
  }
  const handleShowPayment = () => {
    setShowPayPal(true)
  }

  const fetchLeads = async () => {
    try {
      const res = await fetchUserLeads()
      setLeads(res.leads || [])
    } catch (err) {
      console.error('Failed to fetch leads:', err)
      
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    fetchLeads()
  }, [])

  const filteredData = leads
    .filter((item) => {
      const keyword = search.toLowerCase()
      return (
        item.name.toLowerCase().includes(keyword) || item.company.toLowerCase().includes(keyword)
      )
    })
    .filter((item) => (status === 'All' ? true : item.status === status))
    .sort((a, b) => {
      if (sortBy === 'atoz') return a.company.localeCompare(b.company)
      if (sortBy === 'ztoa') return b.company.localeCompare(a.company)
      if (sortBy === 'latest') return new Date(b.date) - new Date(a.date)
      if (sortBy === 'oldest') return new Date(a.date) - new Date(b.date)
      return 0
    })

  const handleCopy = (item) => {
    const textToCopy = `
    Name: ${item.name}
    Email: ${item.email}
    Contact: ${item.contact}
    Company: ${item.company}
    Source: ${item.businessDomain}
    Business domain: ${item.businessDomain}
    Address: ${item.address}
      `.trim()

    navigator.clipboard
      .writeText(textToCopy)
      .then(() => {
        setCopiedRow(item.sno)
        setTimeout(() => setCopiedRow(null), 1500) // Reset after 1.5 seconds
      })
      .catch((err) => {
        console.error('Failed to copy: ', err)
      })
  }

  const totalLeads = filteredData.length
  const paginatedLeads = filteredData.slice(
    (currentPage - 1) * resultsPerPage,
    currentPage * resultsPerPage,
  )
  return (
    <div className="container">
      {/* Filter UI inside a card */}

      <div className="page-height bg-white border p-4">
        <div className="d-flex flex-row justify-content-between g-3 mb-4">
          <div className="col-md-3">
            <input
              type="text"
              placeholder="Search name or company"
              className="form-control"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <h6 className="">#: 10</h6>
          </div>

          <div className="d-flex align-items-center gap-3">
            <span
              onClick={() => {
                setSearch('')
                setStatus('All')
                setSortBy('latest')
              }}
            >
              <GrPowerReset /> Reset Filter
            </span>
            <IconWithTooltip
              icon={<MdOutlineFileDownload size={24} />}
              tooltipText="Download leads"
              // onClick={handleDownloadExcel}
            />
          </div>
        </div>
        {!loading && filteredData.length === 0 ? (
          <NoConnection
            heading={'Start Getting Business Prospects Today!'}
            desc1={
              'Select the Standard Plan  to unlock real business leads and grow your customer base effortlessly.'
            }
            desc2={''}
            linkUrl={handleShowPayment}
            buttonText="Choose Standard Plan Now"
            extraContent={
              showPayPal && (
                <div className="d-flex justify-content-center my-2">
                  <PaypalButton
                    amount={49.99}
                    packageName="Standard"
                    userId={user?._id}
                    couponCode=""
                    onSuccess={handlePaymentSuccess}
                  />
                </div>
              )
            }
          />
        ) : (
          <>
            {' '}
            <div className="d-flex px-3 py-2 bg-light rounded-top fw-bold text-muted border">
              <div className="col-sno">#</div>
              <div className="col-date d-flex align-items-center gap-2">
                Date
                <BiSolidSortAlt
                  className="clickable"
                  onClick={() => setSortBy(sortBy === 'latest' ? 'oldest' : 'latest')}
                />
              </div>
              <div className="col-name">Name</div>

              <div className="col-name">Contact</div>
              <div className="col-email">Email</div>
              <div className="col-action"></div>
            </div>
            {/* List Items */}
            <ul className="list-unstyled">
              {paginatedLeads.length > 0 &&
                paginatedLeads.map((item, index) => (
                  <li key={item._id} className=" mt-2 border rounded shadow-sm p-3 mb-3 bg-white">
                    <div className="d-flex align-items-center">
                      <div className="col-sno">
                        {' '}
                        {(currentPage - 1) * resultsPerPage + index + 1}{' '}
                      </div>
                      <div className="col-date ml-4">{formatDate(item.date)}</div>
                      <div className="col-name">{item.name}</div>

                      <div className="col-phoneno"> {item.contact}</div>
                      <div className="col-emaiil"> {item.email}</div>
                      {/* <div className="col-status"></div> */}
                      <div className="col-action clickable" onClick={() => toggleExpand(item._id)}>
                        {expandedRow === item._id ? <IoIosArrowUp /> : <IoIosArrowDown />}
                      </div>
                    </div>

                    {/* Expanded Row */}
                    {expandedRow === item._id && (
                      <div className="position-relative d-flex flex-row mt-2 text-muted p-4 small border rounded">
                        <div
                          className="position-absolute top-0 end-0 p-2 clickable"
                          onClick={() => handleCopy(item)}
                          title="Copy details"
                        >
                          {copiedRow === item.sno ? (
                            <span className="text-success">✔️</span>
                          ) : (
                            <PiCopy size={20} />
                          )}
                        </div>

                        <div>
                          <div>
                            <strong>Name:</strong> {item.name}
                          </div>
                          <div>
                            {' '}
                            <strong>Email:</strong> {item.email}
                          </div>
                          <div>
                            {' '}
                            <strong>Contact:</strong> {item.contact}
                          </div>
                          <div>
                            {' '}
                            <strong>Company:</strong> {item.company}
                          </div>
                          <div>
                            {' '}
                            <strong>source:</strong> {item.source}
                          </div>
                          <div>
                            <strong>Business domain:</strong> {item.businessDomain}
                          </div>
                          <div>
                            {' '}
                            <strong>Address:</strong> {item.address}
                          </div>
                        </div>
                      </div>
                    )}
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
          </>
        )}
      </div>
    </div>
  )
}

export default LeadTable

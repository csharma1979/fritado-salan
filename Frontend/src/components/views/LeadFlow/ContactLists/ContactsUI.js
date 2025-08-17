import React, { useState } from 'react'
import { useParams, useLocation } from 'react-router-dom'
import { useContactHook } from '../ContactHooks/useContactHook'
import { IoIosArrowUp, IoIosArrowDown, IoMdArrowBack } from 'react-icons/io'
import { PiCopy } from 'react-icons/pi'
import UploadContact from './UploadContact'
import CreateSingleContact from './CreateSingleContact'
import { useNavigate } from 'react-router-dom'

const ContactsUI = () => {
  const { folderName } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [showModal, setShowModal] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [chips, setChips] = useState([folderName])
  const [expandedRow, setExpandedRow] = useState(null)
  const [copiedRow, setCopiedRow] = useState(null)
  const { lists, setLists} = useContactHook()
  const folderData = state?.folderData
  const contacts = folderData?.contacts || []
  const [displayedContacts, setDisplayedContacts] = useState(folderData?.contacts || [])
  const [selectedFolderName, setSelectedFolderName] = useState(folderName)

  const handleOpen = () => setShowModal(true)
  const handleClose = () => setShowModal(false)

  const handleUploadOpen = () => setShowUploadModal(true)
  const handleUploadClose = () => setShowUploadModal(false)
  if (!folderData) {
    return <div>No folder data found for {folderName}. Please navigate via Lists page.</div>
  }

  const removeChip = (chiptoRemove) => {
    setChips((prev) => prev.filter((chip) => chip !== chiptoRemove))

    if (chips.length === 1 && chips[0] === chiptoRemove) {
      setDisplayedContacts([])
    }
  }

  const handleFolderChange = (e) => {
    const selectedFolder = e.target.value
    if (!chips.includes(selectedFolder)) {
      setChips([selectedFolder])
    }
    setSelectedFolderName(selectedFolder)
    const selectedFolderData = lists.find((item) => item.folder === selectedFolder)
    if (selectedFolderData) {
      setDisplayedContacts(selectedFolderData.contacts || [])
    }
  }

  const toggleExpand = (id) => {
    setExpandedRow((prev) => (prev === id ? null : id))
  }
  const handleCopy = (item, index) => {
    const textToCopy = `
Name: ${item.firstName} ${item.LastName}
Email: ${item.email}
Whatsapp: ${item.whatsapp}
SMS: ${item.sms}
Landline: ${item.landlineNumber}
Company: ${item.company}
Business Domain: ${item.businessDomain}
Address: ${item.address}
    `.trim()

    navigator.clipboard
      .writeText(textToCopy)
      .then(() => {
        setCopiedRow(index)
        setTimeout(() => setCopiedRow(null), 1500)
      })
      .catch((err) => {
        console.error('Failed to copy: ', err)
      })
  }

  const handleBack = () => {
    navigate('/lead-flow/contact-lists')
  }
  return (
    <div className="container">
      <div className="page-height bg-white border p-4">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <div className="d-flex flex-row gap-2">
            <span onClick={handleBack}>
              <IoMdArrowBack size={18} />
            </span>
            <h3>Contacts</h3>
          </div>
          <div className="d-flex flex-row gap-3">
            <button className="btn-db " onClick={handleOpen}>
              Add contacts
            </button>
            <button className="btn-db " onClick={handleUploadOpen}>
              Import contacts
            </button>
          </div>
        </div>
        <p>
          This is your contact database. From here, you can view, organize and manage your contacts,
          individually or as a group.
        </p>

        {/* Filter Box */}
        <div className="border rounded p-3 mb-3 bg-light position-relative">
          <h6>Members of lists</h6>
          <div className="d-flex align-items-center gap-2 ">
            <select className="border rounded p-2 " onChange={handleFolderChange}>
              Member of
              {lists.map((item, index) => (
                <option key={index} value={item.folder}>
                  {item?.folder}
                </option>
              ))}
            </select>

            <div className="d-flex flex-wrap gap-2">
              {chips.map((chip, index) => (
                <div
                  key={index}
                  className="badge bg-secondary d-flex align-items-center px-3 py-2 rounded-pill"
                >
                  <h6> {chip}</h6>
                  <button
                    type="button"
                    className="btn-close btn-close-white btn-sm ms-2"
                    aria-label="Remove"
                    onClick={() => removeChip(chip)}
                    style={{ fontSize: '0.6rem' }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact Count and Search */}
        <div className="d-flex justify-content-between align-items-center mb-2">
          <div>
            <strong>{displayedContacts?.length} contact</strong> +{' '}
          </div>
          <div className="d-flex align-items-center">
            <input
              type="text"
              className="form-control"
              placeholder="Search"
              style={{ width: '300px' }}
            />
          </div>
        </div>
        <div className="border">
          <table className="table">
            <thead>
              <tr>
                <th>
                  <input type="checkbox" />
                </th>
                <th>CONTACT</th>
                <th>EMAIL</th>

                <th>CONTACT NUMBER</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {displayedContacts.length > 0 ? (
                displayedContacts.map((contact, index) => (
                  <React.Fragment key={index}>
                    <tr>
                      <td>
                        <input type="checkbox" />
                      </td>
                      <td>
                        {contact.firstName} {contact.lastName}
                      </td>
                      <td>{contact.email}</td>

                      <td>{contact.landlineNumber}</td>
                      <td className="text-end">
                        <span className="clickable" onClick={() => toggleExpand(index)}>
                          {expandedRow === index ? <IoIosArrowUp /> : <IoIosArrowDown />}
                        </span>
                      </td>
                    </tr>
                    {expandedRow === index && (
                      <tr>
                        <td colSpan="7">
                          <div className="position-relative text-muted p-4 small border rounded">
                            <div
                              className="position-absolute top-0 end-0 p-2 clickable"
                              onClick={() => handleCopy(contact, index)}
                              title="Copy details"
                            >
                              {copiedRow === index ? (
                                <span className="text-success">✔️</span>
                              ) : (
                                <PiCopy size={20} />
                              )}
                            </div>
                            <div className="d-flex flex-column gap-2">
                              <span>
                                <strong>Name:</strong> {contact.firstName} {contact.lastName}
                              </span>
                              <span>
                                <strong>Email:</strong> {contact.email}
                              </span>
                              <span>
                                <strong>Whatsapp:</strong> {contact.whatsapp}
                              </span>
                              <span>
                                <strong>SMS:</strong> {contact.sms}
                              </span>
                              <span>
                                <strong>Landline:</strong> {contact.landlineNumber}
                              </span>
                              <span>
                                <strong>Company:</strong> {contact.company}
                              </span>
                              <span>
                                <strong>Business Domain:</strong> {contact.businessDomain}
                              </span>
                              <span>
                                <strong>Address:</strong> {contact.address}
                              </span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="d-flex flex-column align-items-center justify-content-center text-center p-5">
                      <div className="fw-bold">You don't have contacts in this list yet</div>
                      <div className="text-muted my-3">
                        Add new contacts to this list and continue enriching your contact database.
                      </div>
                      <button className="btn-db " onClick={handleOpen}>
                        + Add contacts
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <UploadContact
        show={showUploadModal}
        handleClose={handleUploadClose}
        folderName={selectedFolderName}
       
      />
      <CreateSingleContact
        show={showModal}
        handleClose={handleClose}
        folderName={selectedFolderName}
       
      />
    </div>
  )
}

export default ContactsUI

import React, { useState, useRef } from 'react'
import { FaCloudUploadAlt } from 'react-icons/fa'
import { FiDownload } from 'react-icons/fi'
import { uploadContacts } from '../../../services/LeadService/ContactService'

const UploadContact = ({ show, handleClose, folderName, }) => {
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  const handleBoxClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!folderName) {
      alert('Please enter folder name before uploading.')
      return
    }

    try {
      setUploading(true)
      const result = await uploadContacts(file, folderName)

      alert(`Uploaded ${result.count} contacts successfully`)

      handleClose()
    } catch (error) {
      console.error('Upload error:', error)
      alert(error.response?.data?.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  if (!show) return null

  return (
    <div
      className="modal-wrapper position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1050 }}
    >
      <div
        className="bg-white rounded-3 shadow p-4 modal-box modal-container"
        style={{ maxWidth: '800px', width: '90%' }}
      >
        {/* Header Section */}
        <div className="d-flex justify-content-between align-items-start ">
          <div>
            <div className="d-flex mb-1">
              <h5 className="mb-0 fw-semibold">Import contacts from a file</h5>
            </div>
            <small className="text-muted">
              Upload a file containing all your contacts and their information. This is particularly
              useful when you have a large number of contacts to import.
            </small>
          </div>
          <button className="btn-close" onClick={handleClose}></button>
        </div>

        <hr />

        {/* Upload Section */}
        <div className="my-3">
          <h6>
            <span className="me-2"></span>Upload your file
          </h6>
          <div className="d-flex justify-content-between align-items-center">
            <p className="mb-2">Select a file containing your contacts to import.</p>
            <a href="/sample_contacts.csv" className="text-decoration-none" download>
              <FiDownload /> Download example file (.csv)
            </a>
          </div>

          {/* Dropzone UI */}
          <div
            className="border-dotted border-2 border-secondary rounded text-center py-5 px-3 mt-2"
            style={{ borderStyle: 'dashed', color: '#6c757d' }}
            onClick={handleBoxClick}
          >
            <span>
              <FaCloudUploadAlt size={70} />
            </span>
            <div className="fw-medium">Select your file or drag and drop it here</div>
            <div className="text-muted">.csv, .xlsx or .txt</div>
            <input
              type="file"
              accept=".csv,.xlsx,.txt"
              style={{ display: 'none' }}
              ref={fileInputRef}
              onChange={handleFileChange}
              disabled={uploading}
            />
          </div>

          <p className="mt-3 small text-muted">
            <i className="bi bi-lock me-1"></i>
            We don't sell, rent or use your database for any commercial purposes.
          </p>
        </div>
      </div>
    </div>
  )
}

export default UploadContact

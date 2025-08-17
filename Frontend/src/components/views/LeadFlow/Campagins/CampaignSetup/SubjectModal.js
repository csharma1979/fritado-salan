import React, { useState, useEffect } from 'react'
import { saveEmailSubject } from '../../../../services/LeadService/CampaignService'

const SubjectModal = ({
  show,
  handleClose,
  campaignId,
  onSave,
  initalEmailSubject,
  senderName,
}) => {
  const [subject, setSubject] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (show) {
      setSubject(initalEmailSubject)
    }
  }, [show, initalEmailSubject])

  const handleSave = async () => {
    if (!subject.trim()) {
      setError('Subject is required')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await saveEmailSubject(campaignId, subject)

      if (onSave) onSave(subject)
      setLoading(false)
      handleClose()
    } catch (err) {
      console.error('Error saving subject:', err)
      setError(err.response?.data?.message || 'Failed to save subject. Please try again.')
      setLoading(false)
    }
  }

  if (!show) return null
  return (
    <div
      className=" modal-wrapper position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1050 }}
    >
      <div className="bg-white rounded-3 shadow p-4 modal-box modal-container">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <div className="d-flex align-items-center mb-1">
              <h5 className="mb-0 fw-semibold">Subject</h5>
            </div>
            <small className="text-muted">Add a subject line for this campaign.</small>
          </div>
          <button className="btn-close" onClick={handleClose}></button>
        </div>

        <div className="row">
          {/* Left: Inputs */}
          <div className="col-md-6 mb-4">
            <div className="mb-4">
              <label className="fw-semibold d-flex align-items-center mt-0">
                Subject line <span className="text-danger ms-1">*</span>
                <span className="ms-2" title="Required">
                  ❓
                </span>
              </label>
              <textarea
                rows="4"
                className="form-control"
                style={{ resize: 'none' }}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
              <button type="button" className="btn btn-outline-secondary mt-2">
                🪄 Use AI
              </button>
            </div>
          </div>

          {/* Right: Mobile Preview */}
          <div className="col-md-6 d-flex flex-column align-items-center">
            <div
              className="bg-white border shadow-sm rounded-3 p-3 d-flex flex-column align-items-center"
              style={{
                width: '280px',
                height: '350px',
                border: '10px solid #ccc',
                borderRadius: '36px',
                backgroundColor: '#f8f9fa',
              }}
            >
              {/* Active email */}
              <div className="w-100">
                <div className=" fw-semibold text-center">Inbox</div>
                <div className=" py-3">
                  <div className="d-flex flex-row align-items-center justify-content-between">
                    <p className="fw-semibold mb-0"> {senderName} </p>
                    <p className="text-muted small text-end mb-0">17:45</p>
                  </div>

                  <div className="text-muted small">{subject || 'Message subject...'}</div>
                </div>
              </div>
            </div>

            {/* Footer note & buttons */}
            <div className="text-muted small mt-3">
              Actual email preview may vary depending on the email client.
            </div>
            <div className="d-flex gap-2 justify-content-end mt-3">
              <button type="button" className="btn-db " onClick={handleClose}>
                Cancel
              </button>
              <button type="button" className="btn-db" onClick={handleSave} disabled={loading}>
                {loading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SubjectModal

import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { saveCampaignName } from '../../../../services/LeadService/CampaignService'


const CreateCampaign = ({ show, handleClose }) => {
  const [campaignName, setCampaignName] = useState('')
  const navigate = useNavigate()
  

  const handleCreateCampaign = async () => {
    try {
      const response = await saveCampaignName(campaignName)
      const data = response?.data

      if (data?._id) {
        localStorage.setItem('campaignId', data._id)
      }
      navigate('/marketing-campaign')
    } catch (error) {
      console.error('Failed to create campaign:', error)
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
        style={{ maxWidth: '500px' }}
      >
        <div className="d-flex justify-content-between align-items-start mb-3">
          <h2 className="mb-4">Create an email campaign</h2>
          <button className="btn-close" onClick={handleClose}></button>
        </div>

        {/* Toggle Buttons */}
        <div className="d-flex mb-3 border rounded-pill overflow-hidden">
          <button className="btn flex-fill btn-light fw-bold " disabled>
            Regular
          </button>
          <button className="btn flex-fill btn-outline-light text-dark" disabled>
            A/B Test
          </button>
        </div>

        <p className="text-muted">
          Keep subscribers engaged by sharing your latest news, promoting your bestselling products,
          or announcing an upcoming event.
        </p>

        {/* Campaign Name Input */}
        <div className="form-group mb-2">
          <label className="fw-bold">Campaign name</label>
          <div className="position-relative">
            <input
              type="text"
              className="form-control border border-primary rounded"
              maxLength={128}
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
            />
            <small className="position-absolute top-50 end-0 translate-middle-y me-2 text-muted">
              {campaignName.length}/128
            </small>
          </div>
        </div>

        {/* Buttons */}
        <div className="d-flex flex -row gap-2 justify-content-end">
          <button className="btn-db mx-0" disabled={!campaignName} onClick={handleClose}>
            Cancel
          </button>
          <button className="btn-db mx-0" onClick={handleCreateCampaign}>
            Create campaign
          </button>
        </div>
      </div>
    </div>
  )
}

export default CreateCampaign

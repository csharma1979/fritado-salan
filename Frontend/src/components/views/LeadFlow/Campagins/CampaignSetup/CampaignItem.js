import React, { useEffect, useState } from 'react'
import {
  getContactCountByCampaignId,
  //toggleCampaignScheduleStatus_A
} from '../../../../services/LeadService/ContactService'
import { BsThreeDotsVertical } from 'react-icons/bs'
import axios from 'axios'

const CampaignItem = ({
  campaign: {
    id,
    campaignId,
    title,
    status,
    date,
    recipients,
    opens,
    clicks,
    unsubscribed,
    opensPercent,
    clicksPercent,
    unsubscribedPercent,
    scheduleStatus = 'Draft',
  },
  onClick,
}) => {
  const [currentScheduleStatus, setCurrentScheduleStatus] = useState(scheduleStatus)
  const [isLoading, setIsLoading] = useState(false)
  const [count, setCount] = useState(null)
  const [folderList, setFolderList] = useState([])

  const fetchCount = async () => {
    try {
      const response = await getContactCountByCampaignId(id)
      
      setCount(response.totalContacts)
      setFolderList(response.folderNames)
    } catch (err) {
      console.error('Failed to load contact count')
    }
  }

  useEffect(() => {
    fetchCount()
  }, [id])
  const toggleScheduleStatus = async (e) => {
    e.stopPropagation()

    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Token not found')

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }

      setIsLoading(true)
      const res = await axios.patch(
        'https://server.fritado.com/api/contacts/toggle/schedule-status',
        {
          campaignId: id,
        },
        config,
      )

      //   console.log(res, 'res')

      if (res.status === 200) {
        const newStatus = res.data?.campaignScheduleStatus
        setCurrentScheduleStatus(newStatus)
      } else {
        console.error('Failed to toggle schedule status')
      }
    } catch (error) {
      console.error('Error toggling campaign status:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="d-flex justify-content-between align-items-center p-3 mb-3 border rounded"
      key={id}
      // onClick={() => onClick(id)}
      onClick={() => {
        const campaignData = {
          campaignId: id,
          totalContacts: count,
          folderNames: folderList,
        }
        localStorage.setItem('selectedCampaignData', JSON.stringify(campaignData))
      //  onClick(id)
      }}
      style={{ cursor: 'pointer' }}
    >
      <div className="d-flex align-items-start gap-3">
        <div>
          <h5 className="mb-1">{title}</h5>
          <small className="text-muted">
            #{campaignId} &bull; {status === 'Sent' ? 'Sent on' : 'Last edited'} {date}
          </small>

          {/* Schedule status and toggle switch */}
          <div className="mt-2 d-flex align-items-center gap-3">
            {/* Status dot and label */}
            <div className="d-flex align-items-center">
              <span
                className="me-2"
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  display: 'inline-block',
                  backgroundColor:
                    currentScheduleStatus === 'Start'
                      ? '#198754'
                      : currentScheduleStatus === 'Draft'
                        ? '#6c757d'
                        : '#000',
                }}
              ></span>
              <span className="fw-semibold">{currentScheduleStatus}</span>
            </div>

            {/* Toggle switch */}
            <div className="form-check form-switch m-0">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                id={`toggle-${id}`}
                checked={currentScheduleStatus === 'Start'}
                onChange={toggleScheduleStatus}
                onClick={(e) => e.stopPropagation()}
                disabled={isLoading}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex gap-4 text-center flex-wrap" style={{ marginLeft: '10.5rem' }}>
        {/* Recipients */}
        <div style={{ minWidth: '80px' }}>
          <small className="text-muted d-block">Recipients</small>
          <strong>{count !== null ? count : '-'}</strong>
        </div>
        {/* Opens */}
        <div style={{ minWidth: '80px' }}>
          <small className="text-muted d-block">Opens</small>
          <strong>{opens !== null ? opens : '-'}</strong>
          {opensPercent && <small className="d-block">{opensPercent}</small>}
        </div>
        {/* Clicks */}
        <div style={{ minWidth: '80px' }}>
          <small className="text-muted d-block">Clicks</small>
          <strong>{clicks !== null ? clicks : '-'}</strong>
          {clicksPercent && <small className="d-block">{clicksPercent}</small>}
        </div>
        {/* Unsubscribed */}
        <div style={{ minWidth: '80px' }}>
          <small className="text-muted d-block">Unsubscribed</small>
          <strong>{unsubscribed !== null ? unsubscribed : '-'}</strong>
          {unsubscribedPercent && <small className="d-block">{unsubscribedPercent}</small>}
        </div>
      </div>
      <div className="d-flex align-items-center gap-3" onClick={() => onClick(id)}>
        <span>
          <BsThreeDotsVertical size={22} />
        </span>
      </div>
    </div>
  )
}
export default CampaignItem

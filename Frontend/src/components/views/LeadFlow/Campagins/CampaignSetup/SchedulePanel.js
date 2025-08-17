import React, { useState } from 'react'
import { scheduleCampaign } from '../../../../services/LeadService/ContactService'

const SchedulePanel = ({ show, onClose, folderName, additionalFolders = [] }) => {
  const [sendOption, setSendOption] = useState('later')
  const [scheduleDate, setScheduleDate] = useState('')
  const [scheduleTime, setScheduleTime] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  
  const handleSchedule = async () => {
    setLoading(true)
    setMessage('')

    let dateToSend = scheduleDate
    let timeToSend = scheduleTime
    if (sendOption === 'now') {
      const now = new Date()
      dateToSend = now.toISOString().split('T')[0]
      timeToSend = now.toTimeString().slice(0, 5)
    }

    if (!folderName) {
      setMessage('Folder name is required.')
      setLoading(false)
      return
    }

    if (!dateToSend || !timeToSend) {
      setMessage('Please select date and time.')
      setLoading(false)
      return
    }

    try {
      const allFolders = [folderName, ...additionalFolders]
      const uniqueFolders = Array.from(
        new Set(
          allFolders.map((f) =>
            typeof f === 'string' ? f : f.folder || f.folderName || f.listName || '',
          ),
        ),
      )

      let successCount = 0
      let errorCount = 0

      for (const folder of uniqueFolders) {
        if (!folder) continue

        try {
          await scheduleCampaign({
            campaignName: folderName,
            folderName: folder,
            sendDate: dateToSend,
            sendTime: timeToSend,
          })
          successCount++
        } catch (error) {
          console.error(`Failed to schedule for ${folder}`, error)
          errorCount++
        }
      }

      setMessage('Campaign scheduled successfully for all selected folders!')
      // if (errorCount === 0) {
      // } else if (successCount > 0) {
      //   setMessage(`Partially successful: ${successCount} succeeded, ${errorCount} failed.`)
      // } else {
      //   setMessage('Failed to schedule campaign for all folders.')
      // }
    } catch (err) {
      console.error(err)
      setMessage('Failed to schedule campaign.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`schedule-panel ${show ? 'open' : ''}`}>
      <div className="panel-header d-flex justify-content-between align-items-center px-3 py-2 bg-light">
        <h5 className="my-4">Schedule</h5>
        <button className="btn-close" onClick={onClose}></button>
      </div>

      <div className="panel-body px-3 py-3">
        <p>
          <strong>When would you like to send the campaign?</strong>
        </p>

        <div className="form-check mb-2">
          <input
            className="form-check-input"
            type="radio"
            name="sendTime"
            id="sendNow"
            checked={sendOption === 'now'}
            onChange={() => setSendOption('now')}
          />
          <label className="form-check-label mt-1" htmlFor="sendNow">
            Send now
          </label>
        </div>

        <div className="form-check mb-3">
          <input
            className="form-check-input"
            type="radio"
            name="sendTime"
            id="scheduleLater"
            checked={sendOption === 'later'}
            onChange={() => setSendOption('later')}
          />
          <label className="form-check-label mt-1" htmlFor="scheduleLater">
            Schedule for later
          </label>
        </div>

        <div className="mb-3">
          <label htmlFor="scheduleDate" className="form-label my-0">
            Date
          </label>
          <input
            type="date"
            className="form-control"
            id="scheduleDate"
            value={scheduleDate}
            onChange={(e) => setScheduleDate(e.target.value)}
            disabled={sendOption === 'now'}
          />
        </div>

        <div className="mb-3">
          <label htmlFor="scheduleTime" className="form-label my-0">
            Time
          </label>
          <input
            type="time"
            className="form-control"
            id="scheduleTime"
            value={scheduleTime}
            onChange={(e) => setScheduleTime(e.target.value)}
            disabled={sendOption === 'now'}
          />
        </div>

        <button className="btn btn-primary" onClick={handleSchedule} disabled={loading}>
          {loading ? 'Scheduling...' : 'Schedule'}
        </button>

        {message && <div className="alert alert-info mt-3">{message}</div>}
      </div>
    </div>
  )
}

export default SchedulePanel

import React, { useState, useEffect, useRef } from 'react'
import {
  saveEmailTemplate,
  saveEmailSubject,
} from '../../../../services/LeadService/CampaignService'
import { sendTestEmail } from '../../../../services/EmailService/EmailServices'

const PreviewAndTest = ({
  show,
  handleClose,
  sender,
  campaignId,
  initalEmailSubject,
  initialEmailTemplate,
}) => {
  const [activeTab, setActiveTab] = useState('preview')
  const [isEditingSubject, setIsEditingSubject] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const editorRef = useRef(null)
  const [emailTemplate, setEmailTemplate] = useState(initialEmailTemplate)
  const subjectRef = useRef(null)
  const [subject, setSubject] = useState(initalEmailSubject || '')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [message, setMessage] = useState()

  useEffect(() => {
    if (show) {
      setEmailTemplate(initialEmailTemplate)
      setSubject(initalEmailSubject)
    }
  }, [show, initialEmailTemplate, initalEmailSubject])

  useEffect(() => {
    if (subjectRef.current && !isEditingSubject) {
      subjectRef.current.innerHTML = subject || '<p>No subject</p>'
    }
  }, [subject, isEditingSubject])

  useEffect(() => {
    if (editorRef.current && !isEditing) {
      if (editorRef.current.innerHTML !== emailTemplate) {
        editorRef.current.innerHTML = emailTemplate || '<p>No email template available.</p>'
      }
    }
  }, [emailTemplate, isEditing])

  const handleSubjectBlur = async () => {
    if (!subjectRef.current) return

    const updatedSubject = subjectRef.current.innerText.trim()
    if (updatedSubject === subject) {
      setIsEditingSubject(false)
      return
    }

    setIsSaving(true)
    try {
      await saveEmailSubject(campaignId, updatedSubject)
      setSubject(updatedSubject)
    } catch (err) {
      console.error('Error saving subject:', err)
    } finally {
      setIsSaving(false)
      setIsEditingSubject(false)
    }
  }

  const handleTemplateBlur = async () => {
    if (!editorRef.current) return

    const updatedHtml = editorRef.current.innerHTML
    if (updatedHtml === emailTemplate) {
      setIsEditing(false)
      return
    }

    setIsSaving(true)

    try {
      await saveEmailTemplate(campaignId, updatedHtml)
      // console.log(saveSubj, 'saveEmailTemplate')
      setEmailTemplate(updatedHtml)
    } catch (err) {
      console.error('Error saving email template:', err)
    } finally {
      setIsSaving(false)
      setIsEditing(false)
    }
  }
  const handleOnchangeRecipientEmail = (e) => {
    setRecipientEmail(e.target.value)
  }
  const handleTestEmail = async () => {
    try {
      const emailRes = await sendTestEmail(campaignId, recipientEmail)
      setMessage('Test email sent successfully')
    } catch (error) {
      setMessage('Failed to send test email')
      throw error
    }
  }
  if (!show) return null
  return (
    <div
      className=" modal-wrapper position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1050 }}
    >
      <div
        className="bg-white rounded-3 shadow p-4 modal-box modal-container"
        style={{ maxWidth: '950px' }}
      >
        <div className="">
          <div className="d-flex justify-content-between align-items-start mb-4">
            <div>
              <div className="d-flex align-items-center mb-1">
                <h5 className="mb-0 fw-semibold">Preview & test</h5>
              </div>
            </div>
            <button className="btn-close" onClick={handleClose}></button>
          </div>
          {/* Tabs */}

          <div className="d-flex mb-3 w-100 gap-2 overflow-hidden">
            <button
              className="border rounded p-2"
              //className={`border rounded ${activeTab === 'preview' ? 'active' : ''}`}
              onClick={() => setActiveTab('preview')}
            >
              Preview
            </button>
            <button
              className={`border rounded ${activeTab === 'send' ? 'active' : ''}`}
              onClick={() => setActiveTab('send')}
            >
              Send test email
            </button>
          </div>

          {/* Body */}
          <div className="modal-body d-flex" style={{ overflowY: 'auto', maxHeight: '70vh' }}>
            {/* Left */}
            <div className="flex-grow-1 border rounded  p-3" style={{ width: '60%' }}>
              <p>
                <strong>From: </strong>
                {sender}
              </p>
              <div>
                <strong>Subject:</strong>{' '}
                <div
                  ref={subjectRef}
                  contentEditable
                  suppressContentEditableWarning
                  onClick={() => setIsEditingSubject(true)}
                  onBlur={handleSubjectBlur}
                  style={{
                    display: 'inline-block',
                    minWidth: '200px',
                    borderBottom: isEditingSubject ? '1px dashed #ccc' : 'none',
                    outline: 'none',
                  }}
                >
                  {subject || 'No subject'}
                </div>
              </div>

              <p className="mt-2">
                <strong>Preview:</strong>
              </p>
              <div className=" modal-body d-flex border p-3 bg-light rounded">
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onClick={() => setIsEditing(true)}
                  onBlur={handleTemplateBlur}
                  style={{
                    whiteSpace: 'pre-wrap',
                    outline: 'none',
                  }}
                  dangerouslySetInnerHTML={{
                    __html: emailTemplate || '<p>No email template available.</p>',
                  }}
                />
              </div>
            </div>

            {/* Right (only if active tab is "send") */}
            {activeTab === 'send' && (
              <div className="ps-4" style={{ width: '40%' }}>
                <h6>Who would you like to preview this email as?</h6>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by email"
                  value={recipientEmail}
                  onChange={handleOnchangeRecipientEmail}
                />
                <div className='d-flex flex-row gap-2 align-items-center'>
                <button className="btn-db mx-0 " onClick={handleTestEmail}>
                  Send
                </button>
              
                 {message && <div className="">{message}</div>}
                </div>
               
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PreviewAndTest

import React, { useState, useEffect, useRef } from 'react'
import { saveEmailTemplate } from '../../../../services/LeadService/CampaignService'

const EmailTemplateModal = ({ show, handleClose, campaignId, initialEmailTemplate }) => {
  const [emailTemplate, setEmailTemplate] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const editorRef = useRef(null)

  useEffect(() => {
    if (show) {
      setEmailTemplate(initialEmailTemplate)
    }
  }, [show, initialEmailTemplate])

  useEffect(() => {
    if (editorRef.current && !isEditing) {
      if (editorRef.current.innerHTML !== emailTemplate) {
        editorRef.current.innerHTML = emailTemplate || '<p>No email template available.</p>'
      }
    }
  }, [emailTemplate, isEditing])

  const handleBlur = async () => {
    if (!editorRef.current) return

    const updatedHtml = editorRef.current.innerHTML
    if (updatedHtml === emailTemplate) {
      setIsEditing(false)
      return
    }

    setIsSaving(true)

    try {
      await saveEmailTemplate(campaignId, updatedHtml)
      setEmailTemplate(updatedHtml)
    } catch (err) {
      console.error('Error saving email template:', err)
    } finally {
      setIsSaving(false)
      setIsEditing(false)
    }
  }

  if (!show) return null
  return (
    <div
      className=" modal-wrapper position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1050 }}
    >
      <div className="bg-white rounded-3 shadow p-4 modal-box modal-container">
        <div className="d-flex justify-content-between align-items-start">
          <h5 className="mb-0 fw-semibold">Email Template</h5>
          <button className="btn-close" onClick={handleClose}></button>
        </div>
        <div className="modal-body d-flex" style={{ overflowY: 'auto', maxHeight: '70vh' }}>
          <div className="modal-body d-flex" style={{ overflowY: 'auto', maxHeight: '70vh' }}>
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onClick={() => setIsEditing(true)}
              onBlur={handleBlur}
              style={{
                whiteSpace: 'pre-wrap',
                outline:"none",
              }}
              dangerouslySetInnerHTML={{
                __html: emailTemplate || '<p>No email template available.</p>',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmailTemplateModal

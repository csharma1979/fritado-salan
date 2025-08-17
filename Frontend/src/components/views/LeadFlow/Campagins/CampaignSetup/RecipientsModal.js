import React, { useState, useEffect } from 'react'
import {
  savePrompt,
  updateCampaignRecipients,
} from '../../../../services/LeadService/CampaignService'
import { BsStars } from 'react-icons/bs'
import { useContactHook } from '../../ContactHooks/useContactHook'

import MultiSelectDropdown from './MultiSelectDropdown'

const RecipientsModal = ({
  show,
  handleClose,
  campaignId,
  initialPrompt,
  onSave,
  selectedLists,
  onListSelectionChange,
}) => {
  const [activeTab, setActiveTab] = useState('prompt')
  const [generatedPrompt, setGeneratedPrompt] = useState('')
  const [savedPrompt, setSavedPrompt] = useState([])
  const [loading, setLoading] = useState(false)
  const { lists, setLists } = useContactHook()

  useEffect(() => {
    if (show) {
      setGeneratedPrompt(initialPrompt)
      setSavedPrompt(initialPrompt)
    }
  }, [show, initialPrompt])

  useEffect(() => {
    // Sync selected lists with `lists` fetched from hook
    if (lists?.length && selectedLists?.length) {
      const synced = lists.filter((list) =>
        selectedLists?.some((sel) => sel?.folder === list?.folder),
      )
      onListSelectionChange?.(synced)
    }
  }, [lists])

  const handleSave = async () => {
    setLoading(true)

    try {
      const response = await savePrompt(campaignId, generatedPrompt)
      setSavedPrompt(generatedPrompt)
      if (onSave) onSave(generatedPrompt)
      setLoading(false)
      handleClose()
    } catch (err) {
      console.error('Error saving subject:', err)
      setLoading(false)
    }
  }

  const handleSaveRecipientsLists = async () => {
    try {
      const listNames = selectedLists.map((list) => list?.listName)

      const response = await updateCampaignRecipients(campaignId, listNames)
      handleClose()
    } catch (err) {
      console.error('Error updating campaign recipients:', err)
    }
  }

  const selectedListFolders = JSON.parse(localStorage.getItem('selectedCampaignData'))


  if (!show) return null
  return (
    <div
      className=" modal-wrapper position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1050 }}
    >
      <div className="bg-white rounded-3 shadow p-4 modal-box modal-container">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div className="d-flex mb-3 gap-2 rounded-pill overflow-hidden">
            <button
              className={`campaign-tab-button flex-fill border ${activeTab === 'prompt' ? 'active' : ''}`}
              onClick={() => setActiveTab('prompt')}
            >
              AI Prompt
            </button>
            <button
              className={`campaign-tab-button flex-fill border ${activeTab === 'recipients' ? 'active' : ''}`}
              onClick={() => setActiveTab('recipients')}
            >
              Recipients
            </button>
          </div>

          <button className="btn-close" onClick={handleClose}></button>
        </div>

        {activeTab === 'recipients' ? (
          <div>
            <div className="d-flex justify-content-between align-items-center">
              <div className="text-muted small">
                {selectedListFolders?.totalContacts || 0} recipients selected.
              </div>
            </div>
            <div className="d-flex flex-wrap gap-2 mt-2">
              {(selectedListFolders?.folderNames || []).length > 0 &&
                selectedListFolders.folderNames.filter(Boolean).map((folder, index) => (
                  <div
                    key={index}
                    className="d-inline-flex align-items-center bg-light text-dark border rounded-pill shadow-sm px-3 py-1"
                    style={{ fontSize: '0.9rem', maxWidth: '100%' }}
                  >
                    <span className="text-truncate">{folder}</span>
                  </div>
                ))}
            </div>

            <MultiSelectDropdown
              lists={lists}
              selectedLists={selectedLists}
              setSelectedLists={onListSelectionChange}
            />

            <div className="d-flex justify-content-end mt-4">
              <button className="btn-db" onClick={handleSaveRecipientsLists}>
                Save
              </button>
            </div>
          </div>
        ) : (
          <div className="d-flex flex-column bg-white border p-3">
            <h3 className="text-center pb-3">Start your search with AI</h3>
            <div className="position-relative">
              <textarea
                rows="4"
                cols="50"
                name="generatedPrompt"
                value={generatedPrompt}
                onChange={(e) => setGeneratedPrompt(e.target.value)}
                placeholder=" E.g Engineers in New York in software companies with more than 500 employees"
                className="rounded border p-4 w-100"
              />
            </div>
            <div
              className="d-flex justify-content-end"
              style={{ right: '0%', padding: '0.8rem', cursor: 'pointer' }}
              onClick={handleSave}
            >
              <BsStars size={20} />
              Save prompt
            </div>

            <div
              className="border rounded p-3 text-muted bg-light mt-2"
              style={{
                maxHeight: '100px',
                overflowY: 'auto',
                whiteSpace: 'pre-wrap',
              }}
            >
              {loading ? 'Loading...' : savedPrompt || 'No saved prompt yet.'}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default RecipientsModal

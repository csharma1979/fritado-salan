import React, { useState } from 'react'
import { saveFolderName } from '../../../services/LeadService/ContactService'

const CreateList = ({ show, handleClose }) => {
  const [folderName, setFolderName] = useState('')
  

  const handleFolderName = async () => {
    await saveFolderName(folderName)
    setFolderName('')
    handleClose()
  }
  return (
    <div className={`schedule-panel ${show ? 'open' : ''}`}>
      <div className="panel-header d-flex justify-content-between align-items-center px-3 py-2 bg-light">
        <h5 className="my-4">Create a list</h5>
        <button className="btn-close" onClick={handleClose}></button>
      </div>
      <div className="panel-body px-3 py-3">
        <div className="mb-3">
          <label htmlFor="listName" className="form-label">
            Name of the listName of the list
          </label>
          <input
            type="text"
            value={folderName}
            name="folderName"
            onChange={(e) => setFolderName(e.target.value)}
            className="form-control"
            id="listName"
            placeholder="Enter a list name
"
          />
        </div>

        <button className="btn-db" onClick={() => handleFolderName(folderName)}>
          Create list
        </button>
      </div>
    </div>
  )
}

export default CreateList

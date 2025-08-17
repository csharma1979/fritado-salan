import React, { useState, useEffect } from 'react'
import { IoMdClose } from 'react-icons/io'
import { TiLockClosedOutline } from 'react-icons/ti'

const AddModal = ({ closeModal, handleAddService, handleAddLocation, mode, handleAddNiche }) => {
  const [name, setName] = useState('')

  useEffect(() => {
    document.body.style.overflowY = 'hidden'
    return () => {
      document.body.style.overflowY = 'scroll'
    }
  })
  const saveHndler = async () => {
    if (mode === 'service') {
      await handleAddService(name)
    } else if (mode === 'location') {
      await handleAddLocation(name)
    } else if (mode === 'niche') {
      await handleAddNiche(name)
    }
    closeModal()
  }
  return (
    <div className="">
      <div className="modal-wrapper" onClick={closeModal}></div>
      <div className="modal-box modal-container">
        <button
          onClick={closeModal}
          className="close-btn position-absolute top-0 end-0 p-3"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>

        <div className="d-flex flex-column p-4">
          {mode === 'service' ? 'ADD SERVICE' : mode === 'location' ? 'ADD LOCATION' : 'ADD NICHE'}
          <input
            type="text"
            placeholder={
              mode === 'service'
                ? 'Add service here'
                : mode === 'location'
                  ? 'Add location here'
                  : 'Add niche here'
            }
            className="border rounded px-3 mt-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div>
            <button className="btn-db " onClick={saveHndler}>
              Submit
            </button>
          </div>
        </div>
        <div className="modal-footer">
          <TiLockClosedOutline size={18} />
          This window is secured with 256 bit encryption
        </div>
      </div>
    </div>
  )
}

export default AddModal

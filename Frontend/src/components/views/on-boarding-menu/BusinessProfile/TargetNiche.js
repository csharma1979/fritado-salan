import React, { useState } from 'react'
import { RxCross2 } from 'react-icons/rx'

const TargetNiche = ({
  targetNiche,
  handleAddNiche,
  handleEditNiche,
  handleDeleteNiche,
  handleModalOpen,
}) => {
  const [editableIndex, setEditableIndex] = useState(null)
  const [editValue, setEditValue] = useState('')
  const startEdit = (index) => {
    setEditableIndex(index)
    setEditValue(targetNiche[index])
  }

  console.log("TargetNiche is coming")

  const saveEdit = () => {
    const oldNiche = targetNiche[editableIndex]
    if (editValue && editValue !== oldNiche) {
      handleEditNiche(oldNiche, editValue)
    }
    setEditableIndex(null)
    setEditValue('')
  }
  return (
    <div className="cardd  m-3 p-3 inside-page-bg flex-grow-1 border rounded ">
      <div className="card-bodyy">
        <h4 className="card-title mb-2">Target Niche</h4>
        <p className="card-description">
          Update the target audience to ensure Fritado generates content tailored specifically for
          them.
        </p>
        <div className="d-flex flex-wrap gap-3 align-items-start">
          {Array.isArray(targetNiche) &&
            targetNiche.map((value, index) => (
              <div
                key={index}
                className="border bg-white d-inline-flex align-items-center px-3 py-2 position-relative flex-grow-1 flex-basis-0"
              >
                {editableIndex === index ? (
                  <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={saveEdit}
                    onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                    className="form-control"
                    style={{ border: 'none', outline: 'none', backgroundColor: 'transparent' }}
                    autoFocus
                  />
                ) : (
                  <span
                    className="location-text px-3 py-2"
                    style={{ border: 'none', outline: 'none', backgroundColor: 'transparent' }}
                  >
                    {value}
                  </span>
                )}
                <span className="position-absolute top-0 end-0 p-2">
                  <RxCross2 size={20} onClick={() => handleDeleteNiche(value)} />
                </span>
              </div>
            ))}
        </div>
        <button className="btn-db me-2" onClick={() => handleModalOpen('niche')}>
          Add
        </button>
      </div>
    </div>
  )
}

export default TargetNiche

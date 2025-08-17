import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

const MultiSelectDropdown = ({ lists, selectedLists, setSelectedLists }) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)
  const navigate = useNavigate()

  const handleToggleDropdown = () => {
    setIsOpen(!isOpen)
  }

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsOpen(false)
    }
  }

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleToggleList = (item) => {
    const updated = selectedLists.some((l) => l.folder === item.folder)
      ? selectedLists.filter((l) => l.folder !== item.folder)
      : [...selectedLists, item]

    setSelectedLists(updated)
  }

  const handleMoveToCreateList = () => {
    navigate('/lead-flow/contact-lists')
  }

  return (
    <div className="mb-3" ref={dropdownRef}>
      <label className="fw-semibold d-block mb-1">Send to</label>
      <div
        className="dropdown-toggle-custom"
        onClick={handleToggleDropdown}
        style={{
          border: '1px solid #ccc',
          padding: '10px',
          borderRadius: '5px',
          cursor: 'pointer',
          backgroundColor: '#fff',
        }}
      >
        {/* {selectedLists.length > 0
          ? selectedLists.map((item) => item.folder).join(', ')
          : 'Select list(s)'} */}
        {(selectedLists?.filter(Boolean).length > 0 &&
          selectedLists
            .filter((item) => item && item.folder)
            .map((item) => item.folder)
            .join(', ')) ||
          'Select list(s)'}
      </div>

      {isOpen && (
        <div
          className="dropdown-menu-custom mt-2 position-absolute p-2 w-100"
          style={{
            maxHeight: '200px',
            overflowY: 'auto',
            border: '1px solid #ccc',
            borderRadius: '5px',
            backgroundColor: '#fff',
            zIndex: 1000,
            padding: '10px',
            maxWidth: '500px',
          }}
        >
          {lists.length > 0 ? (
            lists.map((item, index) => (
              <div key={index} className="d-flex align-items-center my-2">
                <input
                  type="checkbox"
                  id={`list-${index}`}
                  //checked={selectedLists.some((l) => l.folder === item.folder)}
                  onChange={() => handleToggleList(item)}
                />
                <label htmlFor={`list-${index}`} className="my-0 ms-2">
                  {item.folder} <span style={{ color: '#888' }}>({item.contactsCount})</span>
                </label>
              </div>
            ))
          ) : (
            <div className="text-muted text-center py-2">
              No lists
              <span
                className="fw-semibold ms-1"
                style={{ cursor: 'pointer' }}
                onClick={handleMoveToCreateList}
              >
                Add list
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default MultiSelectDropdown

import React, { useState, useRef } from 'react'
import { IoMdClose } from 'react-icons/io'
import { Link } from 'react-router-dom'

const AlertPostModal = ({ isOpen, onClose , link ,title , description}) => {
  const modalRef = useRef()

  if (!isOpen) return null
  const handleWrapperClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose()
    }
  }
  return (
    <div className="modal-wrapper" onClick={handleWrapperClick}>
      <div
        className="modal-box modal-container"
        ref={modalRef}
        
      >
        <button
          onClick={onClose}
          className="close-btn position-absolute top-0 end-0 p-2"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>
       
          <div className="d-flex flex-column align-items-center justify-content-center p-3">
            <h3>{title}</h3>
            <p className="text-center">
              {description}
            </p>
            <Link to={link}>
              <button className="btn-db my-0">Connect now</button>{' '}
            </Link>
          </div>
        </div>
      </div>
 
  )
}

export default AlertPostModal

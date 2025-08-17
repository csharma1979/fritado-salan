import React, { useRef, useEffect } from 'react'
import { HiDotsVertical } from 'react-icons/hi'

const PostDropDown = ({ menuItems, showDropdown, toggleDropdown, index, showIcon }) => {
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        toggleDropdown(null)
      }
    }
    if (showDropdown === index) {
      document.addEventListener('click', handleOutsideClick)
    }
    return () => {
      document.removeEventListener('click', handleOutsideClick)
    }
  }, [showDropdown, index, toggleDropdown])

  return (
    <div ref={dropdownRef} className="dot-icon">
      {showIcon && (
        <span onClick={(e) => toggleDropdown(index, e)}>
          <HiDotsVertical size={20} />
        </span>
      )}

      {showDropdown === index && (
        <div className="dropdown-menu-box dot-icon-dropdown bg-white">
          {menuItems.map(({ label, onClick, disabled }, idx) => (
            <span
              key={idx}
              className={`dropdown-item-box border-bottom  p-2 ${disabled ? 'blog-dropdown-disabled' : ''}`}
              onClick={disabled ? null : onClick}
            >
              {label}
            </span>
          ))}
        </div>
      )}
      
    </div>
  )
}

export default PostDropDown

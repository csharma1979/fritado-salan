import React from 'react'
import { IoMdAddCircleOutline } from 'react-icons/io'
import { Link } from 'react-router-dom'

const NoConnection = ({
  heading,
  desc1,
  desc2,
  linkUrl,
  buttonText = 'Add New App',
  extraContent = null,
}) => {
  const handleClick = (e) => {
    if (typeof linkUrl === 'function') {
      e.preventDefault()
      linkUrl()
    }
  }

  return (
    <div className="container">
      <div className="d-flex flex-column justify-content-center align-items-center border page-height">
        <div className="text-center py-4 bg-white">
          <h3 className="">{heading}</h3>
          <p>
            {desc1}
            <br />
            {desc2}
          </p>
          {/* <Link to={linkUrl}>
            <button className="btn-db">
              <span className="pe-2">
                <IoMdAddCircleOutline size={24} />
                Add New App
              </span>
            </button>
          </Link> */}
          {typeof linkUrl === 'string' ? (
            <Link to={linkUrl}>
              <button className="btn-db mt-0">
                <span className="pe-2">
                  <IoMdAddCircleOutline size={24} />
                  {buttonText}
                </span>
              </button>
            </Link>
          ) : (
            <button className="btn-db mt-0" onClick={handleClick}>
              <span className="pe-2">
                <IoMdAddCircleOutline size={24} />
                {buttonText}
              </span>
            </button>
          )}
          {extraContent}
        </div>
      </div>
    </div>
  )
}

export default NoConnection

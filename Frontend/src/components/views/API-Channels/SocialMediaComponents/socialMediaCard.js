import React, { useState } from 'react'
import { SocialMediaIconArray } from '../../data/ConnectData/SocialMediaData'

const SocialMediaCard = () => {
  const [expandedIconId, setExpandedIconId] = useState(null)

  const handleIconClick = (id) => {
    setExpandedIconId((prevExpandedIconId) => (prevExpandedIconId === id ? null : id))
  }
  const handleMouseEnter = (id) => {
    setExpandedIconId(id)
  }

  const handleMouseLeave = () => {
    setExpandedIconId(null)
  }

  return (
    <div className="page-height">
      <div className="d-flex row flex-wrap  p-4 gap-2 ">
        {SocialMediaIconArray.map((item) => (
          <div
            key={item.id}
            className="p-4 mx-3 border border-light-subtle rounded icon-container p-4 col-6 col-sm-4 col-md-3 col-lg-2"
            onMouseEnter={() => handleMouseEnter(item.id)}
            onMouseLeave={handleMouseLeave}
            // onClick={() => handleIconClick(item.id)}
            style={{ cursor: 'pointer', width: '150px', background: '#edf2f4' }}
          >
            <div className="">
              <span>{item.icon}</span>
              <h6 className="text-center py-2">{item.title}</h6>
              {expandedIconId === item.id ? (
                <div className="d-flex flex-row mt-2 justify-content-evenly">
                  <span className="border border-info rounded p-2">{item.elem1}</span>
                  <span className="border border-warning rounded p-2">{item.elem2}</span>
                </div>
              ) : (
                ''
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default SocialMediaCard

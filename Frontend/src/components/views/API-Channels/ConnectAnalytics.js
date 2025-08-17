import React, { useState } from 'react'
import { MdCloudDownload } from 'react-icons/md'
import { FaPlug } from 'react-icons/fa6'
import googleAnalyticsIcon from '../../../assets/brand/google_analytics-icon.svg'
import ConnectOverview from './ConnectOverview'
import { Link } from 'react-router-dom'

const IconArray = [
  {
    id: 1,
    icon: (
      <img
        src={googleAnalyticsIcon}
        alt="Google Analytics"
        style={{ width: '95px', height: '95px' }}
      />
    ),
    elem1: (
      <Link to="/connect/connect-analytics/connect-google-analytics">
        <FaPlug size={18} color="#0D8BF1" />
      </Link>
    ),
    elem2: (
      <Link to="">
        <MdCloudDownload size={20} color="ffc107" />
      </Link>
    ),
    title: 'Google Analytics',
  },
]
const ConnectAnalytics = () => {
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
    <div className="container-fluid">
      <ConnectOverview />
      <div className="container ">
        <div className="page-height">
          <div className="d-flex row flex-wrap  p-4 gap-2 ">
            {IconArray.map((item) => (
              <div
                key={item.id}
                className="mx-3 border border-light-subtle rounded icon-container p-4 col-6 col-sm-4 col-md-3 col-lg-2 analytics-card"
                onMouseEnter={() => handleMouseEnter(item.id)}
                onMouseLeave={handleMouseLeave}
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
      </div>
    </div>
  )
}

export default ConnectAnalytics

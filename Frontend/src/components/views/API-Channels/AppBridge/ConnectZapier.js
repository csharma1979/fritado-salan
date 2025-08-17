import React, { useState } from 'react'
import { MdCloudDownload } from 'react-icons/md'
import { FaPlug } from 'react-icons/fa6'
import ConnectOverview from '../ConnectOverview'
import { Link } from 'react-router-dom'
import ZapierLogo from '../../../../assets/brand/Zapier-logo.png'

const IconArray = [
  {
    id: 1,
    icon: <img src={ZapierLogo} alt="Zapier" style={{ width: '95px', height: '95px' }} />,
    elem1: (
      <Link to="/connect/app-bridge/zapier">
        <FaPlug size={18} color="#0D8BF1" />
      </Link>
    ),
    elem2: (
      <Link to="">
        <MdCloudDownload size={20} color="ffc107" />
      </Link>
    ),
    title: 'Zapier Integration',
  },
]
const ConnectZapier = () => {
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
                className="mx-3 border border-light-subtle rounded icon-container p-4 col-6 col-sm-4 col-md-3 col-lg-2"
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
      </div>
    </div>
  )
}

export default ConnectZapier

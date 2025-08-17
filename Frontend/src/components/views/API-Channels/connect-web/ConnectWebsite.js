import React, { useEffect, useState } from 'react'
import ConnectOverview from '../ConnectOverview'
import { fetchWebsiteDetails } from '../../../services/ConnectWebsite/WebsiteSelection'
import { SiPhp } from 'react-icons/si'
import { FaWordpress, FaCheckCircle, FaNodeJs } from 'react-icons/fa'
import { FaPlug } from 'react-icons/fa6'
import { useNavigate } from 'react-router-dom'
import { PiPowerFill } from 'react-icons/pi'
import { MdPowerOff } from 'react-icons/md'
import { TbJson } from 'react-icons/tb'


const ConnectWebsite = () => {
  const [websiteData, setWebsiteData] = useState([])
  const [expandedIconId, setExpandedIconId] = useState(null)
  const [connectionStatus, setConnectionStatus] = useState({})

  const navigate = useNavigate()

  const IconArray = [
    {
      id: 1,
      icon: <SiPhp size={95} color=" #777BB3" />,
      technology: 'PHP',
      websiteType: 'Custom Website',
      title: 'Custom Technology',
    },
    {
      id: 2,
      icon: <FaWordpress size={95} color="#00749C" />,
      technology: 'Wordpress',
      websiteType: 'Content Management System',
      title: 'Wordpress',
    },
    {
      id: 3,
      icon: <FaNodeJs size={95} color="#3c873a" />,
      technology: 'NodeJs',
      websiteType: 'Content Management System',
      title: 'Nodejs',
    },
    {
      id: 4,
      icon: <TbJson size={95} color="" />,
      technology: 'json',
      websiteType: 'Content Management System',
      title: 'Json',
    },
  ]
  const handleIconClick = (item) => {
    const formattedTechnology = item.technology.toLowerCase().replace(/\s+/g, '-')
    const path = `/connect/${formattedTechnology}-integration`

    navigate(path, {
      state: { websiteType: item.websiteType, technology: item.technology, websiteData },
    })
  }

  const handleMouseEnter = (id) => {
    setExpandedIconId(id)
  }

  const handleMouseLeave = () => {
    setExpandedIconId(null)
  }

  const handlePlugClick = async (item) => {
    handleIconClick(item)
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const responseData = await fetchWebsiteDetails()
        setWebsiteData(responseData)

        // Initialize connection status for all websites
        const initialStatus = responseData.reduce((acc, website) => {
          acc[website._id] = website.websiteConnection
          return acc
        }, {})

        setConnectionStatus(initialStatus)
      } catch (error) {
        console.error('Error fetching website details:', error)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="container-fluid">
      <ConnectOverview />
      <div className="container ">
        <div className="page-height">
          <div className="d-flex row flex-wrap gap-2 p-4">
            {IconArray.map((item) => {
              // Find the corresponding website data for this technology
              const website = websiteData.find((data) => data.technology === item.technology)

              return (
                <div
                  key={item.id}
                  className="col-6 col-sm-4 col-md-3 col-lg-2 p-4 mx-3 border border-light-subtle rounded icon-container icon-div-connect"
                  onMouseEnter={() => handleMouseEnter(item.id)}
                  onMouseLeave={handleMouseLeave}
                  style={{
                    cursor: 'pointer',
                    width: '150px',
                    minWidth: '120px',
                    maxWidth: '200px',
                    background: '#edf2f4',
                  }}
                >
                  {website && connectionStatus[website._id] === 'Active' ? (
                    <span
                      className="d-flex justify-content-end position-relative"
                      style={{ top: '-15px', right: '-15px' }}
                    >
                      <FaCheckCircle size={20} color="#22bb33" />
                    </span>
                  ) : (
                    ''
                  )}

                  <span>{item.icon}</span>
                  <h6 className="text-center py-2">{item.title}</h6>
                  {expandedIconId === item.id && (
                    <div className="d-flex flex-row mt-2 justify-content-evenly">
                      <span
                        className="border border-info rounded p-2"
                        onClick={() => handlePlugClick(item)}
                      >
                        <FaPlug size={18} color="#0D8BF1" />
                      </span>
                      <span className="border border-success rounded p-2">
                        {/* Switch between icons based on connection status */}
                        {website && connectionStatus[website._id] === 'Active' ? (
                          <PiPowerFill size={20} color="#22bb33" />
                        ) : (
                          <MdPowerOff size={20} color="#bb2222" />
                        )}
                      </span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConnectWebsite

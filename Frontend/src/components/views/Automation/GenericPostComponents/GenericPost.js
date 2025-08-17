import React, { useState, useRef } from 'react'
import { IoIosArrowDown } from 'react-icons/io'
import { GoDotFill } from 'react-icons/go'
import { MdOutlineFileUpload } from 'react-icons/md'


const GenericPost = ({
  platformName,
  platformIcon: PlatformIcon,
  toggleClick,
  approveCount,
  pendingCount,
  publishCount,
  setActiveTab,
  extraContent,
}) => {
  const [activeTab, setActiveTabState] = useState('All')

  const handleTabClick = (tabName) => {
    setActiveTabState(tabName)
    setActiveTab(tabName)
  }
  return (
    <div className="">
      <div className="generic-post-section">
        <div className="generic-title-icon">
          <PlatformIcon size={26} color="#2c7ab9" />
          <h2>{platformName}</h2>
         
        </div>
        <IoIosArrowDown size={28} onClick={toggleClick} />
      </div>
      <div className=" generic-post-count-tab">
        <div className="post-count-box">
          <div
            className={`count-tab ${activeTab === 'All' ? 'count-active-tab' : 'count-tab'}`}
            onClick={() => handleTabClick('All')}
          >
            All
          </div>
          <div
            className={`count-tab ${activeTab === 'Pending' ? 'count-active-tab' : 'count-tab'}`}
            onClick={() => handleTabClick('Pending')}
          >
            <GoDotFill size={22} color="red" /> Pending ({pendingCount})
          </div>
          <div
            className={`count-tab ${activeTab === 'approved' ? 'count-active-tab' : 'count-tab'}`}
            onClick={() => handleTabClick('approved')}
          >
            <GoDotFill size={22} color="orange" />
            Approved ({approveCount})
          </div>
          <div
            className={`count-tab ${activeTab === 'Published' ? 'count-active-tab' : 'count-tab'}`}
            onClick={() => handleTabClick('Published')}
          >
            <GoDotFill size={22} color="green" />
            Published ({publishCount})
          </div>
        </div>
        <div className="d-flex align-items-center">{extraContent && extraContent}</div>
      </div>
    </div>
  )
}

export const IconWithTooltip = ({ icon, tooltipText, onClick }) => (
  <div className="icon-container">
    <label className="button-6 border p-2" style={{ cursor: 'pointer' }} onClick={onClick}>
      {icon}
    </label>
    {/* <div className="tooltip my-2">{tooltipText}</div> */}
  </div>
)
export const UploadButton = ({ onFileChange }) => (
  <div className="icon-container">
    <label htmlFor="file-upload" className="button-6 border p-2" style={{ cursor: 'pointer' }}>
      <MdOutlineFileUpload size={24} /> upload
    </label>
    <input id="file-upload" type="file" onChange={onFileChange} style={{ display: 'none' }} />

    <div className="tooltip my-2">Upload blog topics</div>
  </div>
)

export default GenericPost

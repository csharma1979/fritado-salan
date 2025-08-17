import React from 'react'
import LeadFlowMenu from '../LeadFlowMenu'
import NoConnection from '../../API-Channels/SocialMediaPages/NoConnection'
import LeadFinder from './LeadFinder'

const LeadSettings = () => {
  return (
    <div className="container-fluid">
      <LeadFlowMenu />
      {/* <NoConnection
        heading={'Start Getting Business Prospects Today!'}
        desc1={
          'Select the Standard Plan to unlock real business leads and grow your customer base effortlessly.'
        }
        desc2={''}
        linkUrl=""
      /> */}
      <LeadFinder />
    </div>
  )
}

export default LeadSettings

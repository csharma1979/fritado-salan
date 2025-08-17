import React from 'react'
import SocialMediaCard from './SocialMediaComponents/socialMediaCard'
import ConnectOverview from './ConnectOverview'


const ConnectSocialMedia = () => {
 
  return (
    <div className="container-fluid">
      <ConnectOverview />
      <div className='container' >
        <SocialMediaCard />
      </div>
     
    </div>
  )
}

export default ConnectSocialMedia

import React, { useState } from 'react'
import MenuHeader from '../common/MenuHeader'
import { TbTransfer } from "react-icons/tb";
import PageTitle from '../common/PageTitle'

const SocialMediaTabsName = [
  { id: '1', title: 'Website', path: '/connect' },
  { id: '2', title: 'Social media', path: '/connect/connect-social-medias' },
  { id: '3', title: 'Analytics', path: '/connect/connect-analytics' },
  { id: '4', title: 'Email setup', path: '/connect/connect-email' },
]

const ConnectOverview = () => {
  return (
    <div>
      <PageTitle Icon={ TbTransfer} PageTitle="Connect API channels"/>
      <MenuHeader tabsName={SocialMediaTabsName} />
    </div>
  )
}

export default ConnectOverview

import React from 'react'
import MenuHeader from '../common/MenuHeader'
import PageTitle from '../common/PageTitle'
import { BiGitCompare } from 'react-icons/bi'

const LeadtabsName = [
  { id: '1', title: 'Overview', path: '/lead-flow' },
  { id: '2', title: 'Contact lists', path: '/lead-flow/contact-lists' },
  // { id: '3', title: 'Contacts', path: '/lead-flow/leads' },
  // { id: '3', title: 'Settings', path: '/lead-flow/settings' },
]

const LeadFlowMenu = () => {
  return (
    <div className="">
      <PageTitle Icon={BiGitCompare} PageTitle="Lead Flow" />

      <MenuHeader tabsName={LeadtabsName} />
    </div>
  )
}

export default LeadFlowMenu

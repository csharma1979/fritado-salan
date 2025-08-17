import React from 'react'
import { TbTransfer } from 'react-icons/tb'
import { IoHelpBuoyOutline } from 'react-icons/io5'
import { BiSolidUserAccount } from 'react-icons/bi'
import { CNavItem } from '@coreui/react'
import { RiCodeBoxLine } from 'react-icons/ri'
import { AiOutlineDashboard } from 'react-icons/ai'
import { MdOutlineSettingsApplications } from 'react-icons/md'
import { BiGitCompare } from 'react-icons/bi';


const _nav = [
  {
    component: CNavItem,
    name: 'Dashboard',
    to: '/dashboard',
    icon: (
      <span className="pe-2">
        <AiOutlineDashboard size={18} />
      </span>
    ),
  },

  {
    component: CNavItem,
    name: 'Connect',
    to: '/connect',
    icon: (
      <span className="pe-2">
        <TbTransfer size={18} />
      </span>
    ),
  },

  {
    component: CNavItem,
    name: 'Onboarding',
    to: '/business-profile',
    icon: (
      <span className="pe-2">
        <BiSolidUserAccount size={18} />
      </span>
    ),
  },
  {
    component: CNavItem,
    name: 'Onsite SEO',
    to: '/onsite-code',
    icon: (
      <span className="pe-2">
        <RiCodeBoxLine size={18} />
      </span>
    ),
  },

  {
    component: CNavItem,
    name: 'Automation',
    to: '/social-media-automation',
    icon: (
      <span className="pe-2">
        <MdOutlineSettingsApplications size={18} />
      </span>
    ),
  },
  {
    component: CNavItem,
    name: 'Lead Flow',
    to: '/lead-flow',
    icon: (
      <span className="pe-2">
        <BiGitCompare size={18} />
      </span>
    ),
  },

  ////////////////////////////////////// Footer //////////////////////////////////////////////////////
  {
    component: CNavItem,
    name: 'Help Center',
    to: '/help-center',
    icon: (
      <span className="pe-2 ms-2">
        <IoHelpBuoyOutline size={18} />
      </span>
    ),

  },
  
]

export default _nav

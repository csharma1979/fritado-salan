import React from 'react'
import { GrConnect } from 'react-icons/gr'
import { AiOutlineDashboard } from 'react-icons/ai'
import CIcon from '@coreui/icons-react'
import { cilSpeedometer } from '@coreui/icons'
import { CNavItem, CNavTitle } from '@coreui/react'

const SA_nav = [
  {
    component: CNavItem,
    name: 'Admin Dashboard',
    to: '/admin-dashboard',
    icon: (
      <span className="pe-2">
        <AiOutlineDashboard size={18} />
      </span>
    ),
  },
  {
    component: CNavItem,
    name: 'Prompt',
    to: '/prompts',
    icon: (
      <span className="pe-2">
        <GrConnect />
      </span>
    ),
  },
  
  {
    component: CNavItem,
    name: 'Pacakage manager',
    to: '/admin/package-manager',
    icon: (
      <span className="pe-2">
        <GrConnect />
      </span>
    ),
  },
  {
    component: CNavItem,
    name: 'User manager',
    to: '/admin/user-manager',
    icon: (
      <span className="pe-2">
        <GrConnect />
      </span>
    ),
  },
  {
    component: CNavItem,
    name: 'Temp Users',
    to: '/admin/temp-user-manager',
    icon: (
      <span className="pe-2">
        <GrConnect />
      </span>
    ),
  },
  {
    component: CNavItem,
    name: 'Add Coupan',
    to: '/admin/coupan-manager',
    icon: (
      <span className="pe-2">
        <GrConnect />
      </span>
    ),
  },
   {
    component: CNavItem,
    name: 'Payment Details',
    to: '/admin/payment-details',
    icon: (
      <span className="pe-2">
        <GrConnect />
      </span>
    ),
  },
  
]

export default SA_nav

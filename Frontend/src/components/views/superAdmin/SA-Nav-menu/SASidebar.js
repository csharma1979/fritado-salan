import React, { useState } from 'react'


import {
  CCloseButton,
  CSidebar,
  CSidebarBrand,
  CSidebarFooter,
  CSidebarHeader,
  CSidebarToggler,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'

import { SASidebarNav } from './SASidebarNav'

import logo from '../../../../assets/images/logo-white.png'

// sidebar nav config
import navItems from '../SA-Nav-menu/SA_nav'

const SASidebar = ({ sidebarShow, setSidebarShow }) => {
  return (
    <CSidebar
      style={{ backgroundColor: '#004a66' }}
      className={`sidebar-custom ${sidebarShow ? 'show' : 'hide'}`}
      colorScheme="light"
      position="fixed"
      visible={sidebarShow}
      onVisibleChange={(visible) => setSidebarShow(visible)}
    >
      <CSidebarHeader className="border-bottom justify-content-center">
        <CSidebarBrand to="/">
          <img src={logo} width={135} className="d-flex mx-auto justify-center" />
        </CSidebarBrand>
        <CCloseButton className="d-lg-none" dark onClick={() => setSidebarShow(false)} />
      </CSidebarHeader>
      <SASidebarNav items={navItems} />
    
    </CSidebar>
  )
}

export default React.memo(SASidebar)

import React, { useState , lazy } from 'react'
import { useDispatch } from 'react-redux'
import {
  CCloseButton,
  CSidebar,
  CSidebarBrand,
  CSidebarHeader,
} from '@coreui/react'
import { AppSidebarNav } from './AppSidebarNav'
import logo from '../../assets/images/logo-white.png'
import navigation from '../../_nav'
const HelpCenterMessageModal = lazy(() => import('../../components/views/HelpCenter/HelpCenterMessageModal'))

const AppSidebar = ({ sidebarShow, setSidebarShow }) => {
  const dispatch = useDispatch()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const openHelpCenterModal = () => {
    setIsModalOpen(true)
  }

  const closeHelpCenterModal = () => {
    setIsModalOpen(false)
  }

  return (
    <CSidebar
      style={{ backgroundColor: '#004a66' }}
      colorScheme="light"
      position="fixed"
      visible={sidebarShow}
      onVisibleChange={(visible) => setSidebarShow(visible)}
      className={`sidebar-custom ${sidebarShow ? 'show' : 'hide'}`}
    >
      <CSidebarHeader className=" sidebar-header border-bottom justify-content-center">
        <CSidebarBrand to="/">
          <img
            src={logo}
            alt="Logo"
            width={135}
            className="d-flex mx-auto justify-content-center"
          />
        </CSidebarBrand>
        <CCloseButton
          className="d-lg-none custom-close-button"
          style={{ color: 'whitesmoke' }}
          onClick={() => setSidebarShow(false)}
        />
      </CSidebarHeader>
      <AppSidebarNav items={navigation} openHelpCenterModal={openHelpCenterModal} />
      {isModalOpen && (
        <div className="modal-overlay">
        
          <HelpCenterMessageModal closeModal={closeHelpCenterModal} />
        </div>
      )}
    </CSidebar>
  )
}

export default React.memo(AppSidebar)

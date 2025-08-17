import React from 'react'
import Logo from '../../../assets/images/logo2.png'
import { CHeaderNav } from '@coreui/react'
import HeaderDropDown from './DropDownHeader/HeaderDropDown'
import { useLocation ,useNavigate} from 'react-router-dom'
import AppHeaderDropdown from '../../Nav-menu/header/AppHeaderDropdown'

const PublicHeader = () => {
  const location = useLocation(); 
  const navigate = useNavigate();
  const isHelpCenterPage = location.pathname === '/help-center-page';

  const handleLogoClick = () => {
    if (isHelpCenterPage) {
      navigate('/dashboard');  
    }
  }
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white">
      <div
        className="d-flex flex-row justify-content-between  align-items-center w-100"
        style={{ padding: '0 3rem' }} 
      >
        <a className="navbar-brand" 
          href="#" 
          onClick={handleLogoClick} 
          style={{ cursor: isHelpCenterPage ? 'pointer' : 'default' }}  >
          <img
            src={Logo}
            alt="logo"
            className="d-inline-block align-top"
            style={{ height: '3rem', maxWidth: '200px' }}
          />
        </a>
       
        <div className="" id="navbarContent">
          <CHeaderNav className="ms-auto">
            {isHelpCenterPage ? <AppHeaderDropdown /> : <HeaderDropDown />}
          </CHeaderNav>
        </div>
      </div>
    </nav>
  )
}

export default PublicHeader 

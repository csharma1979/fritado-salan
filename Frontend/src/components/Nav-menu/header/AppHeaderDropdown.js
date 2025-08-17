import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logoutUser } from '../../../slice/authSlice'
import { persistor } from '../../../Store/Store'
import { IoLogOutOutline } from 'react-icons/io5'
import { PiCurrencyDollarLight } from 'react-icons/pi'
import { CiUser } from 'react-icons/ci'
import {
  CDropdown,
  CDropdownDivider,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react'

import axios from 'axios'

const AppHeaderDropdown = () => {
  const userData = useSelector((state) => state.auth.user)
  // const [userData, setUserData] = useState(user)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const storedUser = JSON.parse(localStorage.getItem('user'))

  const handleLogoutBtn = async () => {
    try {
      await axios.post(` ${process.env.REACT_APP_BASE_URL}/api/auth/logout`)

      localStorage.removeItem('token')
      localStorage.removeItem('user')

      dispatch(logoutUser())
      persistor.purge()
      navigate('/login')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <CDropdown variant="nav-item">
      <CDropdownToggle placement="bottom-end" className="py-0 pe-3" caret={false}>
        <span>
          <img
            src={userData?.profilePicture}
            alt="Profile"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              objectFit: 'cover',
            }}
          />
        </span>
      </CDropdownToggle>
      <CDropdownMenu className="pt-2" placement="bottom-end">
        <CDropdownItem href="#" className="d-flex fex-row">
          <img
            src={userData?.profilePicture}
            alt="Profile"
            className="user-icon"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              objectFit: 'cover',
            }}
          />
          <div className="user-info">
            <h6 className="mb-0 user-name">
              {userData?.firstname.toUpperCase()} {userData?.lastname.toUpperCase()}
            </h6>
            <span className="user-email">UID: {userData?.email}</span>
            <span className="user-id"> Customer ID : {userData?.userId}</span>
          </div>
        </CDropdownItem>

        <CDropdownDivider />

        <CDropdownItem as={Link} to="/profile">
          <CiUser className="  app-dropdown-icon " />
          Account & Security
        </CDropdownItem>

        <CDropdownItem as={Link} to="/billing-and-plan">
          <PiCurrencyDollarLight className=" app-dropdown-icon " />
          Billings & Plans
        </CDropdownItem>

        <CDropdownDivider />

        <CDropdownItem as="button" onClick={handleLogoutBtn}>
          <IoLogOutOutline className="app-dropdown-icon" />
          Logout
        </CDropdownItem>
      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdown

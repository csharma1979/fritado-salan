import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { logoutUser } from '../../../../slice/authSlice'
import { IoLogOutOutline } from 'react-icons/io5'
import {
  CDropdown,
  CDropdownDivider,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { persistor } from '../../../../Store/Store'
// import BillingModelBox from '../../../views/BillingsAndPlans/BillingModelBox'

const HeaderDropDown = () => {
  const user = useSelector((state) => state.auth.user)
  const [userData, setUserData] = useState(user)
  //const [showSubscriptionModal, setSubscriptionShowModal] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const storedUser = JSON.parse(localStorage.getItem('user'))

  const handleLogoutBtn = async () => {
    try {
      await axios.post(
        ` ${process.env.REACT_APP_BASE_URL}/api/auth/logout`,
        {},
        { withCredentials: true },
      )

      localStorage.removeItem('token')
      localStorage.removeItem('user')

      dispatch(logoutUser())
      persistor.purge()
      navigate('/login')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  // const closeModel = () => {
  //   return setSubscriptionShowModal(false)
  // }
  return (
    <>
      <CDropdown variant="nav-item">
        <CDropdownToggle placement="bottom-end" className="py-0 pe-0" caret={false}>
          <span>
            {/* <FaUser size={25} color="#004a66" /> */}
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
        <CDropdownMenu className="mt-2" placement="bottom-end">
          <CDropdownItem href="#" className="d-flex fex-row align-items-center  user-dropdown-item">
            {/* <FaRegUserCircle
              style={{ marginRight: '8px' }}
              size={44}
              color="#2524249c"
              className="user-icon"
            /> */}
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
                {userData?.firstname?.toUpperCase()} {userData?.lastname?.toUpperCase()}
              </h6>
              <span className="user-email">UID: {userData?.email}</span>
              <span className="user-id"> Customer ID: {userData?.userId}</span>
            </div>
          </CDropdownItem>

          <CDropdownDivider />

          {/* <CDropdownItem
            className="text-danger"
            style={{ cursor: 'pointer' }}
            onClick={() => setSubscriptionShowModal(true)}
          >
            <ImCancelCircle className=" app-dropdown-icon  " />
            Cancel subscription
          </CDropdownItem> */}

          <CDropdownItem href="#" onClick={handleLogoutBtn}>
            <IoLogOutOutline className=" app-dropdown-icon " />
            Logout
          </CDropdownItem>
        </CDropdownMenu>
        {/* {showSubscriptionModal && (
          <div className="modal-overlay" onClick={closeModel}>
            <div className="modal-container">
              <BillingModelBox closeModel={closeModel} />
            </div>
          </div>
        )} */}
      </CDropdown>
    </>
  )
}

export default HeaderDropDown

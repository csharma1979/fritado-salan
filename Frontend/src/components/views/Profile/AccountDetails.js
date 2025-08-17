import React, { useState } from 'react'
import { FaRegUserCircle, FaRegEdit } from 'react-icons/fa'
import { MdOutlineMail } from 'react-icons/md'
import { PiDeviceMobileLight } from 'react-icons/pi'
import ChangePsswordModal from './ChangePsswordModal'
import ChangeSecurityModal from './ChangeSecurityModal'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { RiEdit2Line } from 'react-icons/ri'
import DeleteAccount from './DeleteAccount'
import { GiModernCity } from 'react-icons/gi'
import { IoLocationOutline } from 'react-icons/io5'
import { useSelector } from 'react-redux'
import EditProfileModal from './EditProfileModal'

const AccountDetails = () => {
  const userDetails = useSelector((state) => state.auth.user)
  const [showModal, setShowModal] = useState(false)
  const [securityModal, setSecurityModal] = useState(false)
  // const [userDetails, setUserDetails] = useState(user)
  const [showPin, setShowPin] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)

  return (
    <div className="container">
      <div className="bg-white  page-height  p-4">
        <div className="inside-page-bg  border rounded m-3 ">
          <div className=" d-flex flex-row flex-md-row justify-content-between border-bottom px-4 py-3">
            <div className="d-flex flex-row align-items-center">
              {userDetails?.profilePicture ? (
                <img
                  src={userDetails?.profilePicture}
                  alt="Profile"
                  style={{
                    marginRight: '8px',
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                  }}
                />
              ) : (
                <FaRegUserCircle style={{ marginRight: '0.5rem' }} size={40} color="#2524249c" />
              )}

              <div className="d-flex flex-column">
                <h6 className="fw-semibold mb-0">
                  {userDetails?.firstname?.toUpperCase()} {userDetails?.lastname?.toUpperCase()}
                </h6>
                <span>Customer ID: {userDetails?.userId}</span>
              </div>
            </div>
            <div className="mt-2 mt-md-0" onClick={() => setEditModalOpen(true)}>
              <FaRegEdit size={26} />
            </div>
          </div>
          {/**section 2 */}
          <div className="grid-container">
            <div className="grid-item">
              {/* Column1 */}
              <div className="d-flex flex-column">
                <h6 className="fw-semibold">CONTACT DETAILS</h6>
                <div className="d-flex justify-content-between">
                  <p>
                    <MdOutlineMail style={{ marginRight: '0.4rem' }} /> {userDetails?.email}
                  </p>
                </div>
                <p>
                  <PiDeviceMobileLight style={{ marginRight: '0.4rem' }} />{' '}
                  {userDetails?.contactNumber} 
                </p>
             
                <p>
                  <IoLocationOutline style={{ marginRight: '0.4rem' }} /> {userDetails?.countryCode}
                </p>
                <p>
                  <GiModernCity style={{ marginRight: '0.4rem' }} /> {userDetails?.city} ,
                  {userDetails?.region} 
                </p>
              </div>
            </div>
           
            <div className="grid-item">
              {/* column 2 */}
              <div className="d-flex flex-column">
                <h6 className="fw-semibold">ACCOUNT SECURITY</h6>
                <div>
                  <span>Account password</span>
                  <div className="d-flex justify-content-between">
                    <span>*************</span>
                    <span style={{ cursor: 'pointer' }} onClick={() => setShowModal(true)}>
                      <RiEdit2Line size={18} />
                    </span>
                  </div>
                  {showModal && <ChangePsswordModal OncloseModal={() => setShowModal(false)} />}
                </div>
                <div>
                  <span>Support/Security PIN</span>
                  <div className="d-flex justify-content-between">
                    <span>{showPin ? userDetails.securityPin : '****'}</span>

                    <div style={{ cursor: 'pointer' }} onClick={() => setShowPin(!showPin)}>
                      {showPin ? (
                        <FaEye size={16} style={{ marginRight: '0.2rem' }} />
                      ) : (
                        <FaEyeSlash size={16} style={{ marginRight: '0.2rem' }} />
                      )}
                      <RiEdit2Line
                        size={16}
                        style={{ marginLeft: '0.2rem' }}
                        onClick={() => setSecurityModal(true)}
                      />
                    </div>
                  </div>
                  {securityModal && (
                    <ChangeSecurityModal OncloseModal={() => setSecurityModal(false)} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        <DeleteAccount />
      </div>
      {editModalOpen && (
        <EditProfileModal user={userDetails} onClose={() => setEditModalOpen(false)} />
      )}
    </div>
  )
}

export default AccountDetails

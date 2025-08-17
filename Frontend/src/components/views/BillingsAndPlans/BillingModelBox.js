import React, { useEffect } from 'react'
import { IoMdClose } from 'react-icons/io'
import { TiLockClosedOutline } from 'react-icons/ti'
import { PiFileLockBold } from 'react-icons/pi'

const BillingModelBox = ({ closeModel }) => {
  useEffect(() => {
    document.body.style.overflowY = 'hidden'
    return () => {
      document.body.style.overflowY = 'scroll'
    }
  }, [])
  return (
    <div className="">
      <div className="modal-wrapper" onClick={closeModel}></div>
      <div className=" modal-box modal-container ">
        <button
          onClick={closeModel}
          className="close-btn position-absolute top-0 end-0 p-3"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>

        <div className="d-flex flex-column p-4   ">
          <h5 className="">CANCEL SUBSCRIPTION</h5>
          <div className="text-center  mt-2">
            <span className="py-2">
              <PiFileLockBold size={50} color="rgba(47, 130, 162, 0.859)" />
            </span>
            <h6 className="mt-3">
              Are you sure you want to cancel? You'll lose access to premium features and data.
              Contact support for help.
            </h6>
          </div>
          <button className="btn-db bg-danger">I want to cancel my subscription</button>
        </div>
        <div className="modal-footer border-bottom-rounded">
          <TiLockClosedOutline size={18} />
          This window is secured with 256 bit encryption
        </div>
      </div>
    </div>
  )
}

export default BillingModelBox

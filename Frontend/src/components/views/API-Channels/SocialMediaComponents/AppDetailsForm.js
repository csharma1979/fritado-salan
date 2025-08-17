import React from 'react'
import { MdEditDocument } from 'react-icons/md'
import { FaRegIdCard, FaKey } from 'react-icons/fa'
import { AiFillSave } from 'react-icons/ai'
import { RxCross2 } from 'react-icons/rx'
import { VscDebugBreakpointUnsupported } from 'react-icons/vsc'

// in working mode
const AppDetailsForm = () => {
  return (
    <section>
      <div className="my-3 bg-white">
        <div className="border-bottom p-4">
          <span>
            <VscDebugBreakpointUnsupported size={30} />
          </span>{' '}
          App details
        </div>
        <form className="p-3">
          <div className="mb-3">
            <label htmlFor="appName" className="form-label">
              <MdEditDocument /> App Name
            </label>
            <input type="text" className="form-control" id="appName" />
          </div>
          <div className="row mb-3">
            <div className="col">
              <label htmlFor="appId" className="form-label">
                <FaRegIdCard /> App id
              </label>
              <input type="text" className="form-control" id="appId" />
            </div>
            <div className="col">
              <label htmlFor="appSecret" className="form-label">
                <span className="pe-1">
                  <FaKey />{' '}
                </span>
                App secret
              </label>
              <input type="text" className="form-control" id="appSecret" />
            </div>
          </div>
          <div className="d-grid gap-2 d-md-flex justify-content-end">
            <button className="border-0 rounded px-4 py-3" onClick={onSave}>
              <AiFillSave size={20} />
              Save
            </button>
            <button className="border-0 rounded px-4 py-3" onClick={onCancel}>
              <RxCross2 size={20} />
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default AppDetailsForm

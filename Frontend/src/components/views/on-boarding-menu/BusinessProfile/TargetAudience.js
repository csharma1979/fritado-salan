import React  , {useState} from 'react'
import { RxCross2 } from 'react-icons/rx'
import useBusinessProfile from '../onBoardingCustomHook/useBusinessProfile'

const TargetAudience = ({targetAudience}) => {
  // const {targetAudience, setTargetAudience} = useBusinessProfile();
   const [editableIndex, setEditableIndex] = useState(null)
   console.log("TargetAudience is coming")
  return (
     <div className="cardd  m-3 p-3 inside-page-bg flex-grow-1 border rounded ">
          <div className="card-bodyy">
            <h4 className="card-title mb-2">Target Audience</h4>
            <p className="card-description">
            Update the target audience to ensure Fritado generates content tailored specifically for them.
            </p>
            <div className="d-flex flex-wrap gap-3 align-items-start">
              {Array.isArray(targetAudience) &&
                targetAudience.map((value, index) => (
                  <div
                    key={index}
                    className="border bg-white d-inline-flex align-items-center px-3 py-2 position-relative flex-grow-1 flex-basis-0"
                  >
                    {editableIndex === index ? (
                      <input
                        type="text"
                        // value={newLocationValue}
                        // onChange={handleLocationChange}
                        // onKeyDowns={(e) => handleLocationKeyPress(e, index)}
                        // onBlur={() => saveandUpdateLocation(index)}
                        className="form-control"
                        style={{ border: 'none', outline: 'none',  backgroundColor: 'transparent' }}
                      />
                    ) : (
                      <span
                        className="location-text px-3 py-2"
                       
                        style={{ border: 'none', outline: 'none', backgroundColor: 'transparent' }}
                      >
                        {value}
                      </span>
                    )}
                    <span className="position-absolute top-0 end-0 p-2">
                      <RxCross2 size={20} />
                    </span>
                  </div>
                ))}
            </div>
            <button className="btn-db me-2">
              Add
            </button>
          </div>
        </div>
  )
}

export default TargetAudience

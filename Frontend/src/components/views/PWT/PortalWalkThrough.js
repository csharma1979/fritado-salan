import React, { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { updateProgress } from '../../services/Auth/AuthApi'
import { userToken } from '../../../slice/authSlice'
import { usePortalWalkThrough } from './usePortalWalkThrough'

const PortalWalkThrough = () => {
  const [showPopup, setShowPopup] = useState(false)
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const { fetchUserwebsiteName, handleNextMessage, messages, messageIndex, loading } =
    usePortalWalkThrough()

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search)
    const token = queryParams.get('token')

    if (token) {
      localStorage.setItem('token', token)
      dispatch(userToken(token))
    } else {
      dispatch(userToken(token))
    }
  }, [navigate, dispatch])

  useEffect(() => {
    ;(async () => {
      try {
        await updateProgress('/portal-walk-through', false)
      } catch (error) {
        console.error('Failed to update progress on portal walkthrough page load:', error)
      }
    })()
  }, [])

  return (
    <div>
      <div className="container-fluid">
        <div
          className="d-flex flex-column mt-4 justify-content-center mx-auto bg-white"
          style={{ maxWidth: '960px' }}
        >
          <div className="d-flex flex-column p-3">
            <h2 className="">Watch Our Video Walkthrough</h2>
            <p>
              Explore step-by-step guidance on how to maximize the features and benefits of our
              platform with this comprehensive video tutorial.
            </p>
          </div>
          <div className=" p-3 d-flex justify-content-center ">
            <div className="video-responsive">
              <iframe
                width="850"
                height="250"
                src="https://www.youtube.com/embed/4RVv5o-ctic?si=TbM0KiN59JZJ3ptp&amp;start=24"
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>

        <div className=" col-lg-4 mx-auto">
          {showPopup && (
            <div className="portal-message-box popup-box ">
              <p className="text-center">{messages[messageIndex].text}</p>
              {loading ? (
                <div className="custom-loader"></div>
              ) : (
                <button className="btn-db m-0" onClick={handleNextMessage}>
                  {messages[messageIndex].buttonText}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="d-flex justify-content-center mx-auto my-2 ">
          <div>
            {!showPopup && (
              <button
                onClick={() => {
                  setShowPopup(true)
                  fetchUserwebsiteName()
                }}
                className="mt-3 btn btn-block btn-primary btn-lg font-weight-medium auth-form-btn "
              >
                Explore Your Dashboard
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PortalWalkThrough

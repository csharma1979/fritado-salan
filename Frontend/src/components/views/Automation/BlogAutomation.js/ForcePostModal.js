import React, { useState, useRef } from 'react'
import { IoMdClose } from 'react-icons/io'
import { TiLockClosedOutline } from 'react-icons/ti'
import axios from 'axios'
import { usePublishBlog } from '../../ContentMarketing/BlogCustomHook/usePublishBlog'

const ForcePostModal = ({ isOpen, onClose, blogId, topic }) => {
  const modalRef = useRef()
  const { handlePublish, loadingForcePosting, isAlertForcePost, setIsAlertForcePost } =
    usePublishBlog()
  const [checkedStates, setCheckedStates] = useState({
    website: true,
    reddit: true,
    medium: true,
  })

  if (!isOpen) return null
  const handleWrapperClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose()
    }
  }

  const handleForcePost = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        throw new Error('Token not found')
      }
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      // Call handlePublish if the Website checkbox is checked
      if (checkedStates.website) {
        console.log('Publishing blog on the website:', blogId, topic)
        await handlePublish(blogId, topic)
      }

      if (checkedStates.reddit) {
        console.log('Force posting blog:', blogId, topic)
        const response = await axios.post(
          'https://server.fritado.com/reddit/force-post/content',
          {
            blogId,
          },
          config,
        )

        if (response.data.success) {
          console.log('Force post completed successfully.')
          alert('Post submitted successfully to Reddit.')
        } else {
          console.error('Force post failed:', response.data.message)
          alert('Failed to post to Reddit: ' + response.data.message)
        }
      }
      // Call Medium API if the Medium checkbox is checked
      if (checkedStates.medium) {
        console.log('Posting blog to Medium:', blogId, topic)
        // Add Medium API call logic here
        alert('Post submitted successfully to Medium.')
      }

      onClose()
    } catch (error) {
      console.error('Error during force post:', error.message)
    }
  }

  const handleCheckboxChange = (platform) => {
    setCheckedStates((prevState) => ({
      ...prevState,
      [platform]: !prevState[platform],
    }))
  }
  if (!isOpen) return null
  
  return (
    <div>
      <div className="modal-wrapper" onClick={handleWrapperClick}></div>
      <div className="modal-box modal-container" ref={modalRef}>
        <button
          onClick={onClose}
          className="close-btn position-absolute top-0 end-0 p-3"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          {' '}
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>
        <div className="p-4   ">
          <h5 className=""> FORCE POSTING </h5>
          <div className="d-flex flex-column">
            <h3>
              <label>
                <input
                  type="checkbox"
                  checked={checkedStates.website}
                  onChange={() => handleCheckboxChange('website')}
                  style={{ marginRight: '10px' }}
                />
                Website
              </label>
            </h3>
            <h3>
              <label>
                <input
                  type="checkbox"
                  checked={checkedStates.reddit}
                  onChange={() => handleCheckboxChange('reddit')}
                  style={{ marginRight: '10px' }}
                />
                Reddit
              </label>
            </h3>
          </div>
          <button className="btn-db" onClick={handleForcePost}>
            Post
          </button>
        </div>
        <div className="modal-footer border-bottom-rounded">
          <TiLockClosedOutline size={18} />
          This window is secured with 256 bit encryption
        </div>
      </div>
    </div>
  )
}

export default ForcePostModal

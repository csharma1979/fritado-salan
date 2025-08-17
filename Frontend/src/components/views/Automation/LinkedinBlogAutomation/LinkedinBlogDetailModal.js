import React, { useState, useRef , useEffect } from 'react'
import { IoMdClose } from 'react-icons/io'
import parse from 'html-react-parser'
import { saveBlogCount } from '../../../services/BlogTopicApi'
import { extractLinkedinBlogImagePath } from '../../ContentMarketing/UpcomingBlogs/BlogUtils'
import { TiLockClosedOutline } from 'react-icons/ti'
import {
  approveLinkedinBlog,
  updateLinkedinBlogDescription,
} from '../../../services/SocialMediaBlogService/LinkeidnBlogService'
import DefaultImage from '../../../../assets/images/default-blog-image.png.jpg'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
const BASE_IMAGE_URL = process.env.REACT_APP_BASE_URL

const LinkedinBlogDetailModal = ({ isOpen, onClose, blog, onUpdateStatus }) => {
  const [status, setStatus] = useState(blog?.status || 'pending')
  const [isEditing, setIsEditing] = useState(false)
  const [editedDescription, setEditedDescription] = useState('')

  const modalRef = useRef()

  useEffect(() => {
    if (blog?.blogDescription) {
      setEditedDescription(blog.blogDescription)
    }
  }, [blog])

  const handleWrapperClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose()
    }
  }

  const imageUrl = blog?.blogImage?.length
    ? `${BASE_IMAGE_URL}/linkedin-blog-images/${extractLinkedinBlogImagePath(blog.blogImage[0])}`
    : DefaultImage

  const handleToggle = async () => {
    try {
      if (status === 'pending') {
        await approveLinkedinBlog(blog._id)
        const updatedBlog = { ...blog, status: 'approved' }
        setStatus('approved')
        onUpdateStatus(updatedBlog)
      }
      try {
        await saveBlogCount()
      } catch (error) {
        console.error('Error updating blog counts:', error)
      }
    } catch (error) {
      console.error('Error toggling blog status:', error)
    }
  }

  const handleSave = async () => {
    try {
      const updatedContent = editedDescription
      const response = await updateLinkedinBlogDescription(blog._id, updatedContent)

      if (response.success) {
        setEditedDescription(updatedContent)
        setIsEditing(false)
      } else {
        console.error('Failed to update linkedin blog description:', response.message)
      }
    } catch (error) {
      console.error('Error updating linkedin blog description:', error)
    }
  }
  const constructImageUrl = (relativePath) =>
    `${BASE_IMAGE_URL}/linkedin-blog-images/${relativePath}`

  if (!isOpen) return null

  const handleBlur = async () => {
    if (isEditable) {
      await handleSave()
    }
  }
  const isEditable = blog.blogPostingStatus === 'Pending'
  return (
    <div className="modal-wrapper" onClick={handleWrapperClick}>
      <div
        className="modal-box modal-container mt-4"
        ref={modalRef}
        style={{ maxWidth: '750px', marginTop: '2.5rem' }}
      >
        <button
          onClick={onClose}
          className="close-btn position-absolute top-0 end-0 p-3"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>
        <div className="d-flex flex-column p-4" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          <div className="d-flex flex-row justify-content-between">
            <h5 className="">{blog?.topic || 'Blog Details'}</h5>
            <div className=" d-flex flex-row justify-content-end">
              <label className="switch my-0" htmlFor="toggleButton">
                <input
                  id="toggleButton"
                  type="checkbox"
                  checked={status === 'approved'}
                  onChange={handleToggle}
                  disabled={status === 'approved'}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>
          <div className="position-relative d-flex justify-content-center mt-3">
            <img
              src={constructImageUrl(blog.blogImage[0])}
              // src={imageUrl}
              alt="blog-post-picture"
              className="w-100 rounded mb-3"
              style={{ height: '20rem', objectFit: 'cover' }}
            />
          </div>

          {/* <div className="border rounded p-3">
            <div className="bg-white">
              {parse(
                typeof blog?.blogDescription === 'string'
                  ? blog.blogDescription
                  : 'No Blog Details found',
              )}
            </div>
          </div> */}
          <ReactQuill
            value={editedDescription}
            onChange={setEditedDescription}
            onBlur={handleBlur}
            theme="snow"
            readOnly={!isEditable}
            modules={{
              toolbar: [
                [{ header: [1, 2, 3, false] }],
                ['bold', 'italic', 'underline', 'strike'],
                [{ list: 'ordered' }, { list: 'bullet' }],
                [{ script: 'sub' }, { script: 'super' }],
                [{ indent: '-1' }, { indent: '+1' }],
                [{ direction: 'rtl' }],
                [{ align: [] }],
                ['blockquote', 'code-block'],
                ['link', 'image', 'video'],
                ['clean'],
              ],
            }}
          />
        </div>
        <div className="modal-footer border-bottom-rounded">
          <TiLockClosedOutline size={18} />
          This window is secured with 256 bit encryption
        </div>
      </div>
    </div>
  )
}

export default LinkedinBlogDetailModal

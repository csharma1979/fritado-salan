import React, { useState, useRef, useEffect } from 'react'
import { TiLockClosedOutline } from 'react-icons/ti'
import { IoMdClose } from 'react-icons/io'
import parse from 'html-react-parser'
import { FiUpload } from 'react-icons/fi'
import {
  updateBlogDescription,
  uploadBlogImage,
  selectBlogImageById,
  saveBlogCount,
} from '../../../services/BlogTopicApi'
import { useBlogDetails } from '../../ContentMarketing/BlogCustomHook/useBlogDetails'
import DefaultImage from '../../../../assets/images/default-blog-image.png.jpg'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'

const BASE_IMAGE_URL = process.env.REACT_APP_BASE_URL

const PostModal = ({ onClose, topic, blog, onUpdate, onUpdateStatus }) => {
  const editorRef = useRef()
  const [isEditing, setIsEditing] = useState(false)
  const [editedDescription, setEditedDescription] = useState('')
  const [imageIndex, setImageIndex] = useState(0)
  const [selectedImage, setSelectedImage] = useState()
  const [selectedFile, setSelectedFile] = useState(null)
  const [selectedImageIndex, setSelectedImageIndex] = useState(-1)
  const modalRef = useRef()
  const { status, handleToggle, extractImagePath } = useBlogDetails(topic)

  useEffect(() => {
    if (blog?.data) {
      setEditedDescription(blog.data)
    }
  }, [blog.data])

  const handleWrapperClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose()
    }
  }

  const handleSave = async () => {
    try {
      const updatedContent = editedDescription
      const response = await updateBlogDescription(blog.blogId, updatedContent)

      if (response.success) {
        setEditedDescription(updatedContent)
        setIsEditing(false)
        onUpdate({
          ...blog,
          data: updatedContent,
        })
      } else {
        console.error('Failed to update blog description:', response.message)
      }
    } catch (error) {
      console.error('Error updating blog description:', error)
    }
  }

  const handleImageFileChange = async (event) => {
    const selectImage = event.target.files[0]
    if (selectImage) {
      setSelectedFile(selectImage)
    }
    try {
      const response = await uploadBlogImage(blog.blogId, selectImage)

      if (response.success) {
        const uploadedImagePath = response.data.imagePaths[0]
        const updatedImages = [...(blog.image || []), uploadedImagePath]
        onUpdate({ ...blog, image: updatedImages })

        blog.image = updatedImages
        setImageIndex(0)
      } else {
        console.error('Failed to upload image:', response.message)
      }
    } catch (error) {
      console.error('Upload error:', error)
    }
  }

  const handleImageSelect = async (imagePath, index) => {
    try {
      await selectBlogImageById(blog.blogId, imagePath)
      // const updatedImage = `${BASE_IMAGE_URL}/blog-images/${extractImagePath(imagePath)}`
      const updatedImage = `${BASE_IMAGE_URL}/blog-images/${imagePath}`

      setSelectedImage(updatedImage)
      setSelectedImageIndex(index)
    } catch (error) {
      console.error('Error selecting blog image:', error)
    }
  }

  const handleBlur = async () => {
    if (isEditable) {
      await handleSave()
    }
  }

  const handleStatusChange = async () => {
    try {
      await handleToggle()

      onUpdateStatus(topic, { status: 'approved' })
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }
  const constructImageUrl = (relativePath) => `${BASE_IMAGE_URL}/blog-images/${relativePath}`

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
        <div
          className="d-flex flex-column p-4 mt-3"
          style={{ maxHeight: '70vh', overflowY: 'auto' }}
        >
          <div className="d-flex flex-row justify-content-between">
            <h5 className="">{topic || 'Blog Details'}</h5>
            <div className=" d-flex flex-row justify-content-end">
              <label className="switch my-0" htmlFor="toggleButton">
                <input
                  id="toggleButton"
                  type="checkbox"
                  checked={status === 'approved'}
                  onChange={handleStatusChange}
                  disabled={status === 'approved'}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>

          <div className="d-flex flex-column  gap-2" style={{ maxWidth: '100%' }}>
            {/* full width */}
            <div className="position-relative d-flex justify-content-center my-2  image-container">
              <img
                src={
                  selectedImage
                    ? selectedImage
                    : blog.image && blog.image.length > 0
                      ? constructImageUrl(blog.image[0])
                      : DefaultImage
                }
                alt="blog-post-picture"
                className="w-100 rounded"
                style={{ height: '20rem', objectFit: 'cover' }}
              />
            </div>

            {/* upload image */}
            <div className="d-flex flex-row  justify-content-center align-items-center gap-3 ">
              <div className=" d-flex flex-wrap  gap-3 py-">
                {blog.image &&
                  blog.image
                    .slice(imageIndex, imageIndex + 4)
                    .map((imagePath, index) => (
                      <img
                        key={index}
                        src={constructImageUrl(imagePath)}
                        alt={`Blog Image ${imageIndex + index + 1}`}
                        onClick={() => handleImageSelect(imagePath, index)}
                        className={`${selectedImageIndex === index ? 'border border-primary' : ''}`}
                        style={{ maxWidth: '100px', cursor: 'pointer' }}
                      />
                    ))}
              </div>

              {blog.blogPostingStatus === 'Pending' && blog.image && blog.image.length < 4 && (
                <div className="d-flex justify-content-center custom-file-upload position-relative ">
                  <label htmlFor="image-file-upload" className="" style={{ cursor: 'pointer' }}>
                    <FiUpload size={34} color="#004a65" />
                  </label>
                  <input
                    type="file"
                    id="image-file-upload"
                    onChange={handleImageFileChange}
                    style={{ display: 'none' }}
                  />
                </div>
              )}
            </div>
          </div>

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

export default PostModal

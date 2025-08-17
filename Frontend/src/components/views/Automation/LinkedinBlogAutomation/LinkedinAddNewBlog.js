import React, { useState } from 'react'
import { CgProfile } from 'react-icons/cg'
import useLinkedinBlogForm from '../../ContentMarketing/LinkedinBlogCustomHook/useLinkedinBlogForm'

const LinkedinAddNewBlog = ({ closeAddNewBlog, onBlogAdded }) => {
  const {
    topic,
    blogDescription,
    image,
    setTopic,
    setBlogDescription,
    handleImageChange,
    handleSubmit: submitBlog,
    linkedinUserName,
  } = useLinkedinBlogForm()
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false)
  const previewImageURL = image ? URL.createObjectURL(image) : null

  const maxDescriptionLength = 100

  const toggleDescription = () => {
    setIsDescriptionExpanded((prev) => !prev)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const newBlog = await submitBlog()
      if (newBlog) {
        console.log('New Blog Added:', newBlog);
        onBlogAdded(newBlog.data);
        
      }
    } catch (error) {
      console.error('Error adding new blog:', error)
    }
  }

  const renderDescription = () => {
    if (!blogDescription) return 'Enter a description to preview'

    if (blogDescription.length <= maxDescriptionLength || isDescriptionExpanded) {
      return (
        <>
          {blogDescription}
          {isDescriptionExpanded && (
            <span style={{ color: 'blue', cursor: 'pointer' }} onClick={toggleDescription}>
              {' '}
              less
            </span>
          )}
        </>
      )
    }
    return (
      <>
        {blogDescription.slice(0, maxDescriptionLength)}...
        <span style={{ color: 'blue', cursor: 'pointer' }} onClick={toggleDescription}>
          more
        </span>
      </>
    )
  }

  return (
    <div className="p-2 container linkedin-blog-container ">
      <div className="add-blog">
        <form onSubmit={handleSubmit}>
          <div className=" linkedin-blog">
            <input
              type="text"
              placeholder="Add topic"
              className="add-linkedin-blog"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
            <textarea
              placeholder="Add description"
              className="add-linkedin-blog"
              rows="7"
              maxlength="2500"
              value={blogDescription}
              onChange={(e) => setBlogDescription(e.target.value)}
            />
            <input
              type="file"
              id="linkedin-image"
              className="add-linkedin-blog"
              onChange={handleImageChange}
            />
            <button className="btn-db" type="submit">
              {' '}
              submit
            </button>
          </div>
        </form>
      </div>

      <div className="border rounded p-3 linkedin-preview">
        <div className="d-flex flex-row  gap-2 align-items-center">
          <CgProfile size={34} /> <h4>{linkedinUserName}</h4>
        </div>

        <div className="px-3 py-2">
          <p>{topic || 'Enter a topic to preview'}</p>

          <p>{renderDescription()}</p>
        </div>
        <div>
          {previewImageURL ? (
            <img src={previewImageURL} alt="Preview" style={{ maxWidth: '100%', height: 'auto' }} />
          ) : (
            <p>No image selected</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default LinkedinAddNewBlog

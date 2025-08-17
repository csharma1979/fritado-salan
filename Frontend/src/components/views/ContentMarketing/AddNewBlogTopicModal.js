import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { IoMdClose } from 'react-icons/io'
import { toast } from 'react-hot-toast'
import { addNewBlogTopic  , saveBlogCount,} from '../../services/BlogTopicApi'
import { TiLockClosedOutline } from 'react-icons/ti'
import { UploadButton } from '../Automation/GenericPostComponents/GenericPost'
import { uploadBlogTopics } from '../../services/BlogTopicApi'

const AddNewBlogTopicModal = ({ closeModal, setTopics, topics }) => {
  const [topic, setTopic] = useState('')
  const [file, setFile] = useState(null)

  useEffect(() => {
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflowY = 'scroll'
    }
  })

  const saveHandler = async () => {
    try {
      const res = await addNewBlogTopic(topic)
      setTopics((prevTopics) => [...prevTopics, topic])
      toast.success('Blog topic added successfully')
      closeModal()
       await saveBlogCount()
    } catch (error) {
      console.error('Error adding topic:', error)
    }
  }

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
      try {
        const res = await uploadBlogTopics(selectedFile)

        setTopics([...res.data.topics])
        toast.success('Blog topics uploaded successfully')
        closeModal()
        await saveBlogCount()
      } catch (error) {
        console.error('Upload error:', error)
      }
    }
  }
  return (
    <div className="">
      <div className="modal-wrapper" onClick={closeModal}></div>
      <div className="modal-box modal-container">
        <button
          onClick={closeModal}
          className="close-btn position-absolute top-0 end-0 p-3"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>
        <h5 className="px-4 py-3 " style={{ fontWeight: '600' }}>
          ADD BLOG TOPICS
        </h5>
        <div className="d-flex flex-column px-4  pb-4">
          <h5 className="">Adding single blog topic</h5>
          <div className="d-flex flex-row justify-content-between gap-2">
            <input
              type="text"
              placeholder="Add new blog topic"
              className="border rounded"
              value={topic}
              name="topic"
              style={{ width: '100%' }}
              onChange={(e) => setTopic(e.target.value)}
            />

            <button className="btn-db my-0" onClick={saveHandler}>
              Submit
            </button>
          </div>
        </div>
        <div className="d-flex flex-column px-4 py-2">
          <h5 className="">Bulk upload blog topics</h5>

          <UploadButton onFileChange={handleFileChange} />
        </div>
        <p className="px-4 py-2">
          Note: use the provided template to upload blog topics:{' '}
          <a href="/Sample_CSV_for_blog_topic.xlsx" download className="text-primary">
            <i style={{ marginRight: '1rem', cursor: 'pointer' }}> [Download Template] </i>
          </a>
        </p>
        <div className="modal-footer">
          <TiLockClosedOutline size={18} />
          This window is secured with 256 bit encryption
        </div>
      </div>
    </div>
  )
}

export default AddNewBlogTopicModal

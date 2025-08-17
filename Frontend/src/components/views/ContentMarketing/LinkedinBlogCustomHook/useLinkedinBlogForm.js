import { useEffect, useState } from 'react'
import { createNewBlog } from '../../../services/SocialMediaBlogService/LinkeidnBlogService'
import { fetchLinkedInData } from '../../../services/ConnectWebsite/LinkedinService'
import { toast } from 'react-hot-toast'
import {  saveBlogCount } from '../../../services/BlogTopicApi'

const useLinkedinBlogForm = () => {
  const [topic, setTopic] = useState('')
  const [blogDescription, setBlogDescription] = useState('')
  const [image, setImage] = useState(null)
  const [linkedinUserName, setLinkedinUserName] = useState('')
  

  const handleImageChange = (event) => {
    setImage(event.target.files[0])
  }

  const handleSubmit = async () => {
  //event.preventDefault()

    const formData = new FormData()
    formData.append('topic', topic)
    formData.append('blogDescription', blogDescription)
    if (image) {
      formData.append('image', image)
    }

    try {
      const response = await createNewBlog(formData)
      toast.success('Data added successfully')
      setTopic('')
      setBlogDescription('')
      setImage(null)
      saveBlogCount()
    } catch (error) {
      console.error('Error submitting blog', error)
    }
  }

  const linkedinUserData = async () => {
    if (!linkedinUserName) {
      try {
        const userLinkedinData = await fetchLinkedInData()
        const { firstName, lastName } = userLinkedinData
        setLinkedinUserName(`${firstName} ${lastName}`)
      } catch (error) {
        console.error('Error fetching LinkedIn data', error)
      }
    }
  }
  useEffect(() => {
    linkedinUserData()
  }, [])
  return {
    topic,
    blogDescription,
    image,
    setTopic,
    setBlogDescription,
    handleImageChange,
    handleSubmit,
    linkedinUserName,
  }
}

export default useLinkedinBlogForm

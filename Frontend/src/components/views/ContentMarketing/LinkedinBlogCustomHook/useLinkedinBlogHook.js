import { updateLinkedinPublishDate } from '../../../services/SocialMediaBlogService/LinkeidnBlogService'

const useLinkedinBlogHook = (blogData, setBlogData) => {
  const handleDateChange = async (date, blogId) => {
    try {
      const response = await updateLinkedinPublishDate(blogId, date)
      if (response?.status === 200) {
        setBlogData((prevData) =>
          prevData.map((blog) => (blog._id === blogId ? { ...blog, PublishDate: date } : blog)),
        )
      }
    } catch (error) {
      console.error('Error updating publish date:', error)
    }
  }

  return { blogData, setBlogData, handleDateChange }
}

export default useLinkedinBlogHook

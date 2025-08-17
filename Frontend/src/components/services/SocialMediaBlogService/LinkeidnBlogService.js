import axios from 'axios'
import { SOCIAL_MEDIA_BLOG_ROUTES } from '../APIURL/Apis'
import { toast } from 'react-hot-toast'
import { saveBlogCount } from '../BlogTopicApi'

export const createNewBlog = async (formData) => {
  const url = `${SOCIAL_MEDIA_BLOG_ROUTES.CREATE_LINKEDIN_BLOG}`
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    }
    const response = await axios.post(url, formData, config)
    console.log(response.data, 'from create linkeidn blog function')
    return response.data
  } catch (error) {
    console.error('Error submitting blog', error)
    throw error
  }
}

export const fetchLinkedinBlogsByTopic = async (topic) => {
  const fetchBlogsUrl = `${SOCIAL_MEDIA_BLOG_ROUTES.FETCH_LINKEDIN_BLOG_BY_TOPIC}/${encodeURIComponent(topic)}`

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

    const blogDetailsResponse = await axios.get(fetchBlogsUrl, config)

    return blogDetailsResponse
  } catch (error) {
    console.log('Error while fetching blogs by topic', error)
    return null
  }
}

export const approveLinkedinBlog = async (blogId) => {
  const url = `${SOCIAL_MEDIA_BLOG_ROUTES.APPROVE_LINKEDIN_BLOG}/${blogId}/approve`
  try {
    const LinkeidnBlogStatusResponse = await axios.post(url, {})

    return LinkeidnBlogStatusResponse.data
  } catch (error) {
    console.error('Error approving blog:', error.message)
    throw error
  }
}

export const deleteLinkedinBlog = async (blogId) => {
  const url = `${SOCIAL_MEDIA_BLOG_ROUTES.DELETE_LINKEDIN_BLOG}`
  try {
    const LinkedinBlogDeleteResponse = await axios.delete(url, {
      data: { blogId },
    })
    await saveBlogCount()
    return LinkedinBlogDeleteResponse.data
  } catch (error) {
    console.error('Error deleting blog:', error.message)
  }
}

export const linkedinForcePost = async (blogId) => {
  const url = `${SOCIAL_MEDIA_BLOG_ROUTES.LINKEDIN_FORCE_POST}`
  try {
    const token = localStorage.getItem('token')

    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }

    const reqBody = { blogId }

    const response = await axios.post(url, reqBody, config)

    await saveBlogCount()

    return response.data
  } catch (error) {
    toast.error('Please try again')
    console.log(error, 'Error while doing force post on linkedin')
  }
}

export const saveLinkedinBlogContent = async (topic, blogDescription) => {
  const saveBlogUrl = `${SOCIAL_MEDIA_BLOG_ROUTES.SAVE_LINKEDIN_BLOG}`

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
    const requestBody = {
      topic: topic,
      blogDescription: blogDescription,
    }

    const LinkedinBlogResponse = await axios.post(saveBlogUrl, requestBody, config)
    return LinkedinBlogResponse.data
  } catch (error) {
    console.log('Error while Saving Blog Details in database', error)
    throw error
  }
}

export const updateLinkedinPublishDate = async (blogId, date) => {
  const url = `${SOCIAL_MEDIA_BLOG_ROUTES.UPDATE_LINKEDIN_PUBLISH_DATE}`
  try {
    const requestBody = {
      blogId,
      publishDate: date,
    }

    if (blogId) {
      const response = await axios.put(url, requestBody)
      console.log(response)
      return response
    }
  } catch (Error) {
    console.error('Error updating linkedin publish date:', Error)
  }
}

export const updateLinkedinBlogDescription = async (blogId, editedDescription) => {
  const url = `${SOCIAL_MEDIA_BLOG_ROUTES.UPDATE_LINKEDIN_BLOGDESCRIPTION}`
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
    const requestBody = {
      blogId: blogId,
      blogDescription: editedDescription,
    }
    const updateResponse = await axios.post(url, requestBody, config)

    return updateResponse.data
  } catch (error) {
    console.log('Error while updating blogDescription of linkedin', error)
    throw error
  }
}
//check and save blogImage in db
export const saveBlogImage = async (blogId, blogImage = null) => {
  const saveImageUrl = `${SOCIAL_MEDIA_BLOG_ROUTES.SAVE_LINKEDIN_BLOG_IMAGE}`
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

    const saveLinkedinBlogImage = await axios.post(saveImageUrl, { blogId, blogImage }, config)
    // console.log('Response from saving blog image:', saveLinkedinBlogImage.data)
    return saveLinkedinBlogImage.data
  } catch (error) {
    console.log('Error while saving blog image in db', error)
    throw error
  }
}

export const LinkeidnBlogGenerate = async (blogContent) => {
  const trimmedBlogContent = trimContentToWords(blogContent, 800)
  const openAISecretKey = process.env.OPENAI_SECRET_KEY

  const prompt = `{
    "prompt": 
      "Create a professional, engaging LinkedIn post based on the following blog content. The post should:
Start with a hook to grab attention.
Summarize the key insights or takeaways in 3-5 sentences.
Include a call-to-action (e.g., ask for opinions, invite readers to read the blog, or start a discussion).
Use a tone that is conversational yet professional.
Limit the text to 800-1000 words.
Blog Content: ${trimmedBlogContent} " 
Also generate attractive linkedin post topic  
    }`

  const data = {
    model: 'gpt-3.5-turbo',
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.5,
    max_tokens: 2500,
    top_p: 1.0,
    frequency_penalty: 0.52,
    presence_penalty: 0.5,
    stop: ['11.'],
  }
  const url = 'https://api.openai.com/v1/chat/completions'
  try {
    const response = await axios.post(url, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openAISecretKey}`,
      },
    })

    const LinkeidnblogContent = response.data.choices[0].message.content

    console.log(response.data.choices[0].message.content, 'LinkeidnblogContent')
    return LinkeidnblogContent
  } catch (error) {
    console.error('Error:', error)
  }
}

const trimContentToWords = (content, wordLimit) => {
  const words = content.split(/\s+/) // Split by whitespace
  if (words.length <= wordLimit) {
    return content // Return original content if within word limit
  }
  return words.slice(0, wordLimit).join(' ') + '...' // Trim and append ellipsis
}

//image generate using open ai
export const generateLinkedinBlogImage = async (LinkeidnblogContent) => {
  const openAISecretKey = process.env.OPENAI_SECRET_KEY
  const trimmedLinkeidnBlogContent = trimContentToWords(LinkeidnblogContent, 100)
  const prompt = `{
        "prompt": "Image Generation Prompt for Blog:
        "Create a professional image that aligns with the blog's content and topic. Use the following details for guidance:
       
        Blog Content Overview: ${trimmedLinkeidnBlogContent}
        Consider the following elements when designing the image:
        Theme and Subject Matter: Capture the main theme and subject of the blog. Focus on visual elements that reflect the core message and topic. 
        Tone and Style: The image should match the tone of the blog (e.g., formal, casual, inspirational, informative). Choose an appropriate artistic style (e.g., clean and modern, colorful and dynamic).
        Key Visual Elements: Include any specific elements mentioned in the blog content (e.g., relevant objects, people, settings).
        Color Scheme: Use a color palette that complements the blog's design and enhances readability.
        Typography and Text: If including text, ensure it is legible and enhances the visual appeal without overpowering the main elements.
        Ensure the final image is visually appealing, relevant, and professional, enhancing the overall reader experience."
      }`

  const data = {
    model: 'dall-e-3',
    prompt: prompt,
    n: 1,
    size: '1792x1024',
  }

  const url = 'https://api.openai.com/v1/images/generations'

  try {
    const response = await axios.post(url, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openAISecretKey}`,
      },
    })

    const imageUrl = response.data.data[0].url
    console.log(imageUrl, 'Generated Image URL')
    return imageUrl
  } catch (error) {
    console.error('Error:', error)
  }
}

// Step 4: Save the generated LinkedIn blog content and image to the database
export const handleLinkedinBlog = async (blogId, topic, blogContent) => {
  try {
    // Generate LinkedIn-specific blog content
    const linkeidnBlogContent = await LinkeidnBlogGenerate(blogContent)

    // Save the LinkedIn blog content
    const saveResponse = await saveLinkedinBlogContent(topic, linkeidnBlogContent)
    console.log('Saved LinkedIn Blog:', saveResponse)

    // Generate the image
    const generatedImageUrl = await generateLinkedinBlogImage(linkeidnBlogContent)
    console.log('Generated Image URL:', generatedImageUrl)

    // Save the image associated with the blog
    const saveImageResponse = await saveBlogImage(saveResponse.data._id, generatedImageUrl)
    console.log('Saved Image Response:', saveImageResponse)
    return saveResponse
  } catch (error) {
    console.error('Error in handling LinkedIn blog:', error)
    throw error
  }
}

//Fethc all linkeidn blogs
export const fetchAllLinkedinBlogs = async (page = 1, limit = 10) => {
  const getUrl = `${SOCIAL_MEDIA_BLOG_ROUTES.FETCH_aLL_LINKEDIN_BLOGS}?page=${page}&limit=${limit}`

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

    const response = await axios.get(getUrl, config)
    return response.data
  } catch (error) {
    console.log(error, 'wrror while fetching linkedin blogs')
  }
}

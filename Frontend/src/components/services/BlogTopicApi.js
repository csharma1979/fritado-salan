import axios from 'axios'
import { API_BASE_URL, BLOG_API_ROUTES } from '../services/APIURL/Apis'
import { fetchPromptDetails } from '../services/PromptService/PromptService'
import { getDomianName } from '../services/BusinessDomain/domain'

export const saveBlogCount = async () => {
  const url = `${BLOG_API_ROUTES.SAVE_BLOG_COUNT}`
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
    const blogCounts = await axios.post(url, {}, config)
    // console.log(blogCounts.data, 'blogCounts')
  } catch (err) {
    throw new Error(err.response?.data?.message || 'Error fetching blog counts')
  }
}

export const fetchBlogCount = async () => {
  const getBlogCountApi = `${BLOG_API_ROUTES.GET_BLOG_COUNTS}`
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
    const blogCounts = await axios.get(getBlogCountApi, config)
    return blogCounts.data
  } catch (err) {
    throw new Error(err.response?.data?.message || 'Error fetching blog counts')
  }
}

export const fetchingAboutBusiness = async (e) => {
  const fetchingURL = `${BLOG_API_ROUTES.GET_BUSINESS_PROFILE}`
  //console.log("fetchingURL" ,fetchingURL);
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

    const response = await axios.get(fetchingURL, config)
    const { data } = response.data
    //console.log(response, 'resab')
    return data
  } catch (error) {
    console.log('Error while fetching About Business content from database', error)
    throw error
  }
}

export const fetchOpenAITopics = async (
  aboutBusiness,
  keywords,
  industryType,
  productsAndServices,
  location,
  maxTopics,
) => {
  const promptDetailsResponse = await fetchPromptDetails()
  const promptDetails = promptDetailsResponse[0]
  const openAISecretKey = process.env.OPENAI_SECRET_KEY
  // console.log('openAISecretKey', openAISecretKey)

  const instruction = `${promptDetails.BlogTopic}`

  // const prompt = `${instruction} Company Information: ${industryInfo}`
  const prompt = `As an SEO and content expert, please provide me with a comprehensive list of blog topics based on the following information, without needing to include the rationale or conclusions.
  1. About Business - ${aboutBusiness}
  2. Industry type - ${industryType}
  3. Keywords - ${keywords}
  4. Product And Services - ${productsAndServices}
  5. Location - ${location}

  `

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

  try {
    const response = await axios.post('https://api.openai.com/v1/chat/completions', data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openAISecretKey}`,
      },
    })

    const responseData = response.data
    const generatedTopics = responseData.choices[0].message.content
      .split('\n')
      .map((topic) => topic.trim())
      .filter((topic) => topic.length > 0)
    return generatedTopics.slice(0, maxTopics)
  } catch (error) {
    throw new Error('Error while fetching topics from OpenAI')
  }
}

export const saveBlogTopic = async (topics) => {
  const blogTopicUrl = `${BLOG_API_ROUTES.SAVE_BLOG_TOPIC}`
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
      apiResponse: topics,
    }
    const response = await axios.post(blogTopicUrl, requestBody, config)
    console.log('Saved', response)
    return response.data
  } catch (error) {
    console.log('Error while Saving Blog Topics content in database', error)
    throw error
  }
}

export const addNewBlogTopic = async (topic) => {
  const addNewTopicUrl = `${BLOG_API_ROUTES.ADD_NEW_TOPIC}`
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
    const newTopicAdded = await axios.post(addNewTopicUrl, { topic }, config)

    return newTopicAdded
  } catch (error) {
    console.log('Error while adding new topics in database', error)
    throw error
  }
}

export const uploadBlogTopics = async (file) => {
  const uploadTopicUrl = `${BLOG_API_ROUTES.UPLOAD_BLOG_TOPICS}`
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const formData = new FormData()
    formData.append('file', file)

    const response = await axios.post(uploadTopicUrl, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    })
    // console.log('Upload success:', response.data);
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Error uploading image')
  }
}

export const downloadBlogTopicsExcel = async () => {
  const downloadUrl = `${BLOG_API_ROUTES.DOWNLOAD_BLOG_TOPICS}`
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const downloadedResponse = await axios.get(downloadUrl, {
      responseType: 'blob',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    return downloadedResponse.data
  } catch (error) {
    console.error('Error downloading Excel file:', error)
    throw error
  }
}

export const gettingBlogTopics = async () => {
  const getUrl = `${BLOG_API_ROUTES.FETCH_BLOG_TOPICS}`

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
    const blogTopicResponse = await axios.get(getUrl, config)
    const resBgTpc = blogTopicResponse.data.data.topics
    //console.log("blogTopicResponse" , blogTopicResponse.data.data.topics);
    return resBgTpc
  } catch (error) {
    if (axios.isAxiosError(error)) {
      // You can inspect the error response status here
      if (error.response?.status === 404) {
        console.warn('Blog topics not found (404)')
        return [] // Return empty array to keep UI functional
      }
    }

    console.error('Error while fetching Blog Topics data', error)
    return []
  }
}

export const fetchALLblogs = async () => {
  const getUrl = `${BLOG_API_ROUTES.GET_ALL_BLOGS}`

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
    const Blogs = await axios.get(getUrl, config)
    const AllBlogs = Blogs.data.data

    return AllBlogs
  } catch (error) {
    console.log('Error while fetching Blog Topics data', error)
  }
}

//Generate blog
export const BlogGenerate = async (topic, targetAudience) => {
  const BusinessName = localStorage.getItem('businessName')
  // console.log(BusinessName, 'BusinessName')
  //const promptDetailsResponse = await fetchPromptDetails()
  //const promptDetails = promptDetailsResponse[0]
  const formattedTargetAudience = targetAudience.join(', ')
  const openAISecretKey = process.env.OPENAI_SECRET_KEY

  const initialPrompt = `
Generate a professional, SEO-optimized blog for ${BusinessName} focusing on ${topic}. Ensure the content aligns with industry standards, maintains a natural and engaging tone, and provides high-quality, informative insights.
Follow these SEO guidelines:
Provide the article in clean, well-structured HTML format, ensuring web publishing compatibility.
Use the related keyword 4-6 times naturally throughout.
Structure content with H1, H2, and H3 headings, using keyword-rich subheadings.
Write a compelling meta description (under 160 characters) that includes the primary keyword.
Write a comprehensive blog (1,500–2,500 words) ensuring detailed yet easy-to-read content.
Hook the reader within the first 100 words and set clear expectations.
Organize the content with clear, conversational headings and subheadings for better readability.
Include 3–5 sections (200–400 words each), covering key aspects of the topic.
Use 2–4 paragraphs per section, keeping sentences short and digestible.
Enhance readability with bullet points, lists, and short paragraphs.
Maintain a conversational yet authoritative tone with industry insights and data. 
`

  const initialData = {
    model: 'gpt-3.5-turbo',
    messages: [
      {
        role: 'user',
        content: initialPrompt,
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
    const initialResponse = await axios.post(url, initialData, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openAISecretKey}`,
      },
    })
    const blogContent = initialResponse.data.choices[0].message.content
    console.log(blogContent, 'content by AI')

    return blogContent
  } catch (error) {
    console.error('Error:', error)
  }
}

//save blog description with its topic and image

export const saveAllBlogs = async (topic, blogDescription) => {
  const saveBlogUrl = `${BLOG_API_ROUTES.SAVE_BLOGS}`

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

    const BlogResponse = await axios.post(saveBlogUrl, requestBody, config)
    return BlogResponse.data
  } catch (error) {
    console.log('Error while Saving Blog Details in database', error)
    throw error
  }
}

export const checkBlogAvailability = async () => {
  const checkUrl = `${BLOG_API_ROUTES.CHECK_BLOGS}`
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
    const response = await axios.get(checkUrl, config)

    const missingTopics = response.data.missingTopics

    //  console.log('misingTopics', missingTopics)
    return missingTopics
  } catch (error) {
    console.log('Error while checking blog availability:', error.message)
  }
}

export const fetchBlogsByTopic = async (topic) => {
  const fetchBlogsUrl = `${BLOG_API_ROUTES.FETCH_BLOG_BY_TOPIC}/${encodeURIComponent(topic)}`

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
    //console.log('blogDetailsResponse', blogDetailsResponse)
    return blogDetailsResponse.data
  } catch (error) {
    console.log('Error while fetching blogs by topic', error)
    return null
  }
}

// delete blog topic and its blog details
export const deleteBlogAndBlogTopic = async (topicName) => {
  const deleteUrl = `${BLOG_API_ROUTES.DELETE_BLOG_TOPIC}`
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
    const deleteBlog = await axios.delete(deleteUrl, {
      headers: config.headers,
      data: {
        topicName,
      },
    })

    return deleteBlog.data
  } catch (err) {
    throw new Error(err.response?.data?.message || 'Errordeleteing blog')
  }
}

export const updateBlogDescription = async (blogId, editedDescription) => {
  const updateBlogUrl = `${BLOG_API_ROUTES.UPDATE_BLOG_DETAILS}`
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

    const updateResponse = await axios.put(updateBlogUrl, requestBody, config)
    //console.log('updateResponse', updateResponse)
    return updateResponse.data
  } catch (error) {
    console.log('Error while updating blog description:', error)
    throw error
  }
}

export const approveBlog = async (blogId) => {
  const approveBlogUrl = `${API_BASE_URL}/api/openAi/blogs/${blogId}/approve`
  // console.log("approveBlogUrl" ,approveBlogUrl)
  try {
    const statusResponse = await axios.put(approveBlogUrl, {})

    if (statusResponse.status === 200) {
      // console.log('Blog approved successfully')

      return statusResponse.data
    } else {
      console.error('Failed to approve blog:', statusResponse.statusText)
      throw new Error(statusResponse.statusText)
    }
  } catch (error) {
    console.error('Error approving blog:', error.message)
    throw error
  }
}

export const getBlogStatusByTopic = async (topic) => {

  const url = `${BLOG_API_ROUTES.GET_BLOG_STATUS}`
  try {
    const response = await axios.post(url, { topics: topic })
    return response.data.data // array of blog statuses
  } catch (error) {
    console.error('Error fetching blog statuses in batch:', error)
    return []
  }
}

export const getRecentBlog = async () => {
  const recentBlogUrl = `${BLOG_API_ROUTES.RECENT_BLOG}`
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
    const recentBlog = await axios.get(recentBlogUrl, config)
    console.log(recentBlog, 'recentBlog')
    return recentBlog
  } catch (error) {
    console.log('Error while fetching recent blog according to publish date', error)
    throw error
  }
}

export const schedulePostTime = async (postScheduleData) => {
  const scheduleBlogUrl = `${BLOG_API_ROUTES.SCHEDULE_BLOG_POST_TIME}`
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

    const schedulePostResponse = await axios.post(scheduleBlogUrl, postScheduleData, config)
    // console.log(schedulePostResponse, 'schedule response')
    return schedulePostResponse
  } catch (error) {
    console.log('Error while scheduling blog post time', error)
    throw error
  }
}

export const getPostScheduledTime = async () => {
  const getScheduledUrl = `${BLOG_API_ROUTES.GET_SCHEDULED_TIME_BY_USER}`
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
    const scheduledData = await axios.get(getScheduledUrl, config)
    console.log(scheduledData, 'post schedule respose coming')
    return scheduledData
  } catch (error) {
    console.log('Error while scheduling blog post time', error)
    throw error
  }
}

//upload blog image
export const uploadBlogImage = async (blogId, file) => {
  const uploadUrl = `${BLOG_API_ROUTES.UPLOAD_IMAGE}/${blogId}/upload-image`
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const formData = new FormData()
    formData.append('imageFiles', file)

    const response = await axios.post(uploadUrl, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    })

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Error uploading image')
  }
}

//select blog image
export const selectBlogImageById = async (blogId, imagePath) => {
  const selectImageUrl = `${BLOG_API_ROUTES.SELECT_IMAGE}`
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

    const selectedBlogImage = await axios.put(selectImageUrl, { blogId, imagePath }, config)
  } catch (error) {
    console.log('Error while updating selected blog image in db', error)
    throw error
  }
}
//check and save blogImage in db
export const saveBlogImage = async (blogId, blogImage = null) => {
  const saveImageUrl = `${BLOG_API_ROUTES.SAVE_BLOG_IMAGE}`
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

    const saveBlogImage = await axios.post(saveImageUrl, { blogId, blogImage }, config)
    console.log('Response from saving blog image:', saveBlogImage.data)
    return saveBlogImage.data
  } catch (error) {
    console.log('Error while saving blog image in db', error)
    throw error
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
export const generateImage = async (topic, blogContent) => {
  const openAISecretKey = process.env.OPENAI_SECRET_KEY
  const trimmedBlogContent = trimContentToWords(blogContent, 100)
  const prompt = `{
      "prompt": "Image Generation Prompt for Blog:
      "Create a professional image that aligns with the blog's content and topic. Use the following details for guidance:
      Blog Title:${topic}    
      Blog Content Overview: ${trimmedBlogContent}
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

// function to handle image generation and saving
export const handleBlogImage = async (blogId, topic, blogContent) => {
  try {
    const generatedImageUrl = await generateImage(topic, blogContent)
    console.log('Generated blog image URL:', generatedImageUrl)

    // Save the generated image in the database
    const saveResponse = await saveBlogImage(blogId, generatedImageUrl)
    console.log(saveResponse, 'saveResponse handleBlogImage')
    return saveResponse.data.imagePath
  } catch (error) {
    console.error('Error in handling blog image:', error)
    throw error
  }
}

// force post blog on wordress website
export const publishBlogtoWordpress_f = async (blogId) => {
  const publish_url = `${BLOG_API_ROUTES.PUBLISH_BLOG}`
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
    const websiteName = await getDomianName(token)

    const { fullUrl } = websiteName

    const publishBlogResponse = await axios.post(publish_url, {
      blogId: blogId,
      wordpressUrl: `${fullUrl}/wp-admin/admin-post.php?action=fritadoai_submit_article`,
    })
    const data = publishBlogResponse.data
    console.log(data, 'data')
    // if (data.success === false) {
    //   throw new Error(data.message || 'Blog publishing failed')
    // }
    return data
  } catch (error) {
    console.error('Error in publishBlogtoWordpress:', error?.response?.data || error.message)
    throw new Error(error?.response?.data?.message || 'Failed to publish blog')
  }
}

export const publishBlogtoNodejs = async (blogId) => {
  const publish_url = `${BLOG_API_ROUTES.PUBLISH_BLOG_NODEJS}`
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
    const websiteName = await getDomianName(token)

    const { webhookUrl } = websiteName

    const publishBlogResponse = await axios.post(publish_url, {
      //userApiUrl: `http://localhost:30000/fritado/api/webhook`,
      userApiUrl: `${webhookUrl}/api/webhook`,
      blogId: blogId,
      //userApiUrl: `${webhookUrl}/api/webhook`,
    })
    console.log(publishBlogResponse, 'publishBlogResponse ')
    if (publishBlogResponse.status === 200) {
      return publishBlogResponse.data
    } else {
      throw new Error(publishBlogResponse.data.message)
    }
  } catch (error) {
    throw new Error('Failed to publish blog')
  }
}

// force post blog on PHP Website using webhook url
export const publishBlogtophp = async (blogId) => {
  const php_publish_url = `${BLOG_API_ROUTES.PUBLISH_BLOG_PHP}`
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

    const payload = {
      blogID: blogId,
    }

    const publishBlogResponse = await axios.post(php_publish_url, payload, config)

    if (publishBlogResponse.data.success === false) {
      throw new Error(publishBlogResponse.data.message || 'Blog publishing failed')
    }
    return publishBlogResponse.data
  } catch (error) {
    console.error('Error in publishBlogtophp :', error?.response?.data || error.message)
    throw new Error(error?.response?.data?.message || 'Failed to publish blog')
  }
}

// update publsih date change

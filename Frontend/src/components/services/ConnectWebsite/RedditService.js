import { SOCIAL_MEDIA_BLOG_ROUTES } from '../APIURL/Apis'
import axios from 'axios'
import {toast} from 'react-hot-toast'

export const getRedditUserInfo = async (req, res) => {
  const url = `${SOCIAL_MEDIA_BLOG_ROUTES.FETCH_REDDIT_DATA}`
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
    const response = await axios.get(url, config)

    const userData = response.data.data
    return userData
  } catch (error) {
    console.error(`Error while fetching user's reddit information from db`, error)
  }
}

// Disconnect Reddit user
export const disconnectRedditUser = async () => {
  const url = `${SOCIAL_MEDIA_BLOG_ROUTES.DISCONNECT_REDDIT}`
  try {
    //user token who is login into my website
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
    // const response = await axios.delete(url, config)
    const response = await axios.post(url, {}, config)
    console.log(response, 'deleteRedditInData')
    return response.data
  } catch (error) {
    console.error(
      'Error disconnecting reddit account of user:',
      error.response ? error.response.data : error.message,
    )
  }
}

//Forcepost reddit blog post
export const forcePostOnReddit = async (blogId) => {
  const url = `${SOCIAL_MEDIA_BLOG_ROUTES.FORCE_POST_REDDIT}`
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
    const response = await axios.post(
      url,
      {
        blogId,
      },
      config,
    )
   
    toast.success('Blog posted on reddit successfully!')
  } catch (error) {
    toast.error('Error during force post:', error.message)
  }
}

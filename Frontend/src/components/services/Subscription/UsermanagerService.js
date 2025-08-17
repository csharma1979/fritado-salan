import axios from 'axios'
import { USER_MANAGER, AUTH_API_ROUTES } from '../APIURL/Apis'

//date format function
export const formatDate = (dateString) => {
  const date = new Date(dateString)
  const day = date.getDate()
  const month = date.toLocaleString('default', { month: 'short' })
  const year = date.getFullYear().toString().slice(-2)

  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  const seconds = date.getSeconds().toString().padStart(2, '0')

  return `${day} ${month} ${year} ${hours}:${minutes}:${seconds}`
}

export const fetchUserInfo = async () => {
  const fetchUrl = `${USER_MANAGER.FETCH_USER_INFO}`
  try {
    const userResponse = await axios.get(fetchUrl)
    const userData = userResponse.data
    // console.log('userResponse', userData);
    return userData
  } catch (error) {
    console.log('Error while fetching user details', error)
  }
}

//delete user
export const deleteUser = async (userId) => {
  const deleteUserUrl = `${USER_MANAGER.DELETE_USER_DATA}`
  try {
    const response = await axios.delete(deleteUserUrl, { data: { userId } })
    return response.data
  } catch (error) {
    console.error('Error deleting user:', error)
    throw error
  }
}

export const getTempUser = async () => {
  const url = `${AUTH_API_ROUTES.GET_TEMP_USERS}`
  try {
    const tempUserResponse = await axios.get(url)

    return tempUserResponse.data.tempUsers
  } catch (error) {
    console.error('Error while fetch temp users:', error)
  }
}

export const adminImpersonateUser = async (userId) => {
  const url = `${AUTH_API_ROUTES.IMPERSONATE_USER}`
  const admintoken = localStorage.getItem('token')
  if (!admintoken) {
    throw new Error('Token not found , please login first')
  }
  const config = {
    headers: {
      Authorization: `Bearer ${admintoken}`,
    },
  }
  const response = await axios.post(url, { userId }, config)
  return response;
}

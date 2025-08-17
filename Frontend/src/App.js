import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import './scss/style.scss'
import AppRoutes from './AppRoutes'
import { useNavigate } from 'react-router-dom'
import { getUserDetails } from './components/services/Auth/AuthApi'
import UseInactivityTimeout from './UseInactivityTimeoutHook.js'

const App = () => {
  const storedTheme = useSelector((state) => state.theme) || 'light'

  const navigate = useNavigate()

  const [userData, setUserData] = useState('')
  const [loading, setLoading] = useState(true)
  
  const themeClass = storedTheme === 'dark' ? 'c-dark' : 'c-light'

  UseInactivityTimeout(15 * 60 * 1000, !!userData)

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const userDetails = await getUserDetails()
        setUserData(userDetails)
      } catch (error) {
        console.warn('Failed to fetch user details:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserDetails()
  }, [])

  useEffect(() => {
    document.body.classList.remove('c-dark', 'c-light')
    document.body.classList.add(themeClass)
  }, [themeClass])

  useEffect(() => {
    if (userData && userData.role === 'user' && !userData.stepsCompleted) {
      navigate(userData.lastVisited)
    }
  }, [userData])

  if (loading) {
    return null
  }
  const isAuthenticated = !!userData
  return(
    
    <AppRoutes isAuthenticated={isAuthenticated} />)
}

export default React.memo(App)

import React, { Suspense, lazy, useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import Spinner from './components/views/common/Spinner'
import Login from './components/views/pages/Login'
import Register from './components/views/pages/Register'
import ProtectedRoute from './components/ProtectedRoute'

import { userToken } from './slice/authSlice'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'


const VerifyOtp = lazy(() => import('./components/views/pages/VerifyOtp'))
const ForgotPassword = lazy(() => import('./components/views/pages/ForgotPassword'))
const NewPassword = lazy(() => import('./components/views/pages/NewPassword'))
const BusinessInfo = lazy(() => import('./components/views/on-boarding-menu/BusinessInfo'))
const Prompts = lazy(() => import('./components/views/superAdmin/Prompts/Prompts'))
const AdminDashboard = lazy(() => import('./components/views/superAdmin/SADasboard/AdminDashboard'))
const DomainPage = lazy(() => import('./components/views/on-boarding/DomainPage'))
const PortalWalkThrough = lazy(() => import('./components/views/PWT/PortalWalkThrough'))
const SALayout = lazy(() => import('./components/views/superAdmin/SALayout'))
const DefaultLayout = lazy(() => import('./layout/DefaultLayout'))
const OnBoardingLayout = lazy(() => import('./layout/OnBoardingLayout'))

//const HelpCenterPage = lazy(() => import('./components/views/HelpCenter/HelpCenterPage'))
//const PageSpeedInsights = lazy(() => import('./components/views/on-boarding/PageSpeedInsights'))

const AppRoutes = ({ isAuthenticated }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search)
    const urlToken = queryParams.get('token')
    

    if (urlToken) {
      localStorage.setItem('token', urlToken)

      dispatch(userToken(urlToken))
    }
  }, [navigate, dispatch])





  let userData = null
  const userDataString = localStorage.getItem('user')
  // userData = userDataString ? JSON.parse(userDataString) : null
  if (userDataString) {
    try {
      userData = JSON.parse(userDataString)
    } catch (e) {
      console.error('Error parsing user data from localStorage:', e)
    }
  }

  const userRole = userData ? userData.role : 'user'

  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        {userRole === 'superAdmin' ? <Route path="*" element={<SALayout />} /> : null}
        {/* {userRole === 'superAdmin' ? (
          <Route path="*" element={<SALayout />} />
        ) : (
          <Route path="*" element={<DefaultLayout />} />
        )} */}
        {/* <Route path="*" element={<DefaultLayout />} /> */}

        {/* Authentication Routes */}
        <Route exact path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<NewPassword />} />

        <Route element={<OnBoardingLayout />}>
        <Route
          path="/business-domain"
          element={<ProtectedRoute element={<DomainPage />} isAuthenticated={isAuthenticated} />}
        />

        <Route
          path="/portal-walk-through"
          element={
            <ProtectedRoute element={<PortalWalkThrough />} isAuthenticated={isAuthenticated} />
          }
        />

        <Route
          path="/business-info"
          element={<ProtectedRoute element={<BusinessInfo />} isAuthenticated={isAuthenticated} />}
        />
 </Route>
        <Route
          path="/prompt"
          element={<ProtectedRoute element={<Prompts />} isAuthenticated={isAuthenticated} />}
        />

        {userRole !== 'superAdmin' && <Route path="*" element={<DefaultLayout />} />}

        <Route
          path="/super-admin-dashboard"
          element={
            <ProtectedRoute element={<AdminDashboard />} isAuthenticated={isAuthenticated} />
          }
        />
        
        {/* <Route
          path="/help-center-page"
          element={
            <ProtectedRoute element={<HelpCenterPage />} isAuthenticated={isAuthenticated} />
          }
        /> */}
        {/*
        <Route
          path="/pagespeed-insights"
          element={
            <ProtectedRoute element={<PageSpeedInsights />} isAuthenticated={isAuthenticated} />
          }
        /> */}
      </Routes>
    </Suspense>
  )
}

export default React.memo(AppRoutes)

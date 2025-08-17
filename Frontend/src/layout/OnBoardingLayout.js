import React from 'react'
import Header from '../components/views/common/PublicHeader'
import { Outlet } from 'react-router-dom'
import AuthFooter from '../components/views/common/AuthFooter'

const OnBoardingLayout = () => {
  return (
    <div>
      <Header />
      <main>
        <Outlet />
      </main>
      <AuthFooter />
    </div>
  )
}

export default OnBoardingLayout

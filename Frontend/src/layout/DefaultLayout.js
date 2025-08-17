import React, { Suspense, lazy, useState, useEffect } from 'react'
import { AppSidebar, AppFooter, AppHeader } from '../components/Nav-menu/index'
import { useSelector } from 'react-redux'
import Spinner from '../components/views/common/Spinner'

const AppContent = lazy(() => import('../components/Nav-menu/AppContent'))

const DefaultLayout = () => {
  const [sidebarShow, setSidebarShow] = useState(true)
  const storedTheme = useSelector((state) => state.theme) || 'light'

  const themeClass = storedTheme === 'dark' ? 'c-dark' : 'c-light'

  useEffect(() => {
    document.body.classList.remove('c-dark', 'c-light')
    document.body.classList.add(themeClass)
  }, [themeClass])

  return (
    <div>
      <AppSidebar sidebarShow={sidebarShow} setSidebarShow={setSidebarShow} />
      <div className="wrapper d-flex flex-column min-vh-100">
        <AppHeader sidebarShow={sidebarShow} setSidebarShow={setSidebarShow} />
        <div className="body flex-grow-1">
          {/* <AppContent /> */}
          <Suspense fallback={<div><Spinner /></div>}>
            <AppContent />
          </Suspense>
        </div>
        <AppFooter />
      </div>
    </div>
  )
}

export default DefaultLayout

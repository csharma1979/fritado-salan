import React , {Suspense} from 'react'
import { Route, Routes } from 'react-router-dom'
import { CContainer } from '@coreui/react'
import routes from '../../routes'
import ProtectedRoute from '../ProtectedRoute'
import { useSelector } from 'react-redux';

const AppContent = () => {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  return (
    <CContainer className="px-4" lg>
      {/* <Suspense fallback={<div>Loading Appcontent...</div>}> */}
      <Routes>
        {routes.map((route, idx) => {
          return (
            route.element && (
              <Route
                key={idx}
                path={route.path}
                exact={route.exact}
                name={route.name}
                element={
                  // <route.element />
                  <ProtectedRoute 
                    element={<route.element />} 
                    isAuthenticated={isAuthenticated} 
                  />
                }
               // element={<route.element />}
              />
            )
          )
        })}
      </Routes>
      {/* </Suspense> */}
    </CContainer>
  )
}

export default React.memo(AppContent)

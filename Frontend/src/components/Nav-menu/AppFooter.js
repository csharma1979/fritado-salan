import React from 'react'
import { CFooter } from '@coreui/react'
import { Link } from 'react-router-dom'

const AppFooter = () => {
  const currentYear = new Date().getFullYear(); 
  return (
    <CFooter className="px-4 mt-5">
      <div>
        
        <span className="ms-1 px-2" style={{textDecoration:"none"}}>
          &copy;{currentYear} Copyright :
          <Link to="https://www.fritado.com" className=" text-dark" style={{textDecoration:"none"}}>
            <span className ="px-2">
             Fritado Ai 
            </span>
          </Link>
          | All rights reserved
        </span>
      </div>
    </CFooter>
  )
}

export default React.memo(AppFooter)

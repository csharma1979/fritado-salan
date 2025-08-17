import React from 'react'

const AuthFooter = () => {
  const currentYear = new Date().getFullYear(); 
  return (
    <div className="d-flex flex-column align-items-center auth px-0  position-relative">
      <div className=" w-100 mt-1 mx-5 border border-top-1 "></div>
      <div className=" mt-3 text-center d-flex mx-auto">
        <p>© {currentYear} copyright : Fritado Technologies | All rights reserved.</p>
      </div>
    </div>
  )
}

export default AuthFooter

import React from 'react'

const PageTitle = ({Icon , PageTitle}) => {
  return (
    <div className="mx-0">
      <div className="d-sm-flex d-flex flex-row heading-container">
        <span className=" heading-icon">
          <Icon size={30} />
        </span>
        <h1 className="page-heading">{ PageTitle} </h1>
      </div>
    </div>
  )
}

export default PageTitle

import React from 'react'

const BlogEmptyState = ({ filterType, filters, resetFilters }) => {
  let emptyMessage = 'No blogs found yet!'
  let subMessage = 'Start creating engaging content for your audience.'

  const statusType = filterType || filters.status

  if (statusType === 'approved' || statusType === 'Approved') {
    emptyMessage = 'No approved blogs yet!'
    subMessage = 'Once approved, your blog topics will appear here.'
  } else if (statusType === 'published' || statusType === 'Published') {
    emptyMessage = 'No published blogs yet!'
    subMessage = 'Once your blogs are published, they will appear here.'
  } else if (statusType === 'pending' || statusType === 'Pending') {
    emptyMessage = 'No pending blogs yet!'
    subMessage = 'Once your blogs are pending, they will appear here.'
  }

  return (
    <div className="container p-0">
      <div className="d-flex flex-column align-items-center justify-content-center page-height">
        <h3>{emptyMessage}</h3>
        <p className="text-center">{subMessage}</p>
        <button className="btn-db my-0" onClick={() => resetFilters()}>
          Schedule Blog
        </button>{' '}
      </div>
    </div>
  )
}

export default BlogEmptyState

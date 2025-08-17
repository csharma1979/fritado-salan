import { useEffect } from 'react'

export const truncateTopic = (topic, maxChars) => {
  if (topic.length <= maxChars) {
    return topic
  }
  return topic.slice(0, maxChars) + '...'
}

export const isValidDate = (date) => {
  return date instanceof Date && !isNaN(date.getTime())
}

//Extract Image path of linkedinBlog image
export const extractLinkedinBlogImagePath = (path) => {
  if (typeof path === 'string') {
    const basePath =
      'F:\\Fritado - WEBSITE\\Portal-platform\\Backend\\controllers\\LinkedinBlogImage\\'
    const relativePath = path.replace(basePath, '').replace(/\\/g, '/')

    return relativePath
  }
  return ''
}


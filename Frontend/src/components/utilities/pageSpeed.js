
export const trimUrl = (url, line, column) => {
  const maxLength = 40 
  if (url.length > maxLength) {
    const trimmedUrl = url.slice(-maxLength)
    return `[…${trimmedUrl}:${line}:${column}]`
  }
  return `${url}:${line}:${column}`
}

export const formatContent = (content) => {
  if (Array.isArray(content)) {
    return content.map((item) => formatContent(item)).join(', ')
  }

  if (typeof content === 'object' && content.url) {
    return trimUrl(content.url, content.line, content.column)
  }
  if (typeof content === 'string') {
    return parseLinks(content)
  }

  return JSON.stringify(content)
}

export const parseLinks = (text) => {
  const regex = /\[([^\]]+)\]\((https?:\/\/[^\s]+)\)/g
  const parts = []
  let lastIndex = 0

  text.replace(regex, (match, p1, p2, offset) => {
    if (offset > lastIndex) {
      parts.push(text.slice(lastIndex, offset))
    }
    parts.push(
      <>
      <div className='mt-2 d-flex align-items-center'>
        <span className=' p-2' style={{ fontWeight: '600', fontSize: '1rem' }}>Fritado AI Recommendation: </span>

        <a
          href={p2}
          target="_blank"
          rel="noopener noreferrer"
          style={{ textDecoration: 'none', color: '#06f' , marginLeft:"0.25rem" }}
        >
          {p1}
        </a>
        </div>
      </>,
    )
    lastIndex = offset + match.length
  })

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return parts
}
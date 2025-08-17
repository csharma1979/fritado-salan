import { Link, useLocation } from 'react-router-dom'
import { useMemo } from 'react'

const formatBreadcrumbName = (text) => {
  if (!text) return ''
  // Replace dashes with spaces and capitalize the first letter
  const formattedText = text.replace(/-/g, ' ')
  return formattedText.charAt(0).toUpperCase() + formattedText.slice(1).toLowerCase()
}

const capitalizeFirstLetter = (text) => {
  if (!text) return ''
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
}
const Breadcrumb = () => {
  const location = useLocation()

  const breadcrumbs = useMemo(() => {
    const pathnames = location.pathname.split('/').filter((x) => x)

    const breadcrumbsArray = []
    let accumulatedPath = ''

    // Build up the breadcrumb paths
    pathnames.forEach((name, index) => {
      accumulatedPath += `/${name}`
      breadcrumbsArray.push({ name: formatBreadcrumbName(name), path: accumulatedPath })
    })

   // console.log('Breadcrumbs Array:', breadcrumbsArray)
    return breadcrumbsArray
  }, [location.pathname])

  return (
    <div className="breadcrumbs pb-3">
      {breadcrumbs.map(({ name, path }, index) => {
        const isLast = index === breadcrumbs.length - 1
        return isLast ? (
          <span key={path} className="ms-1">
            {name} {/* Current page name, no link */}
          </span>
        ) : (
          <span key={path}>
            <Link to={path} className="breadcrumb-link">
              {name}
            </Link>{' '}
            /
          </span>
        )
      })}
    </div>
  )
}

export default Breadcrumb

import React from 'react'
import { NavLink, useLocation, matchPath } from 'react-router-dom'
import PropTypes from 'prop-types'
import SimpleBar from 'simplebar-react'
import 'simplebar-react/dist/simplebar.min.css'
import { CBadge, CNavLink, CSidebarNav } from '@coreui/react'

export const AppSidebarNav = ({ items, openHelpCenterModal }) => {
  const location = useLocation()
  const navLink = (name, icon, badge) => {
    return (
      <>
        {icon && React.cloneElement(icon)}
        {name && <span>{name}</span>}
        {badge && (
          <CBadge color={badge.color} className="ms-auto">
            {badge.text}
          </CBadge>
        )}
      </>
    )
  }

  const isRouteActive = (path) => {
    return !!matchPath({ path, end: false }, location.pathname) // Generic path matching
  }

  const navItem = (item, index) => {
    const { component: Component, name, badge, icon, ...rest } = item
    const active = isRouteActive(rest.to)

    return (
      <Component as="div" key={index} className="nav-item-custom ">
        {/* <CNavLink> */}
          <NavLink
            to={rest.to}
            style={({ isActive: isNavLinkActive }) =>
              active || isNavLinkActive
                ? {
                    color: '#4992ad',
                    fontWeight: '600',
                    padding: '10px',
                    borderRadius: '5px',
                  }
                : { color: 'inherit' }
            }
            className="nav-link"
            onClick={(e) => {
              if (name === 'Help Center') {
                e.preventDefault()
                openHelpCenterModal()
              }
            }}
          >
            {navLink(name, icon, badge)}
          </NavLink>
        {/* </CNavLink> */}
      </Component>
    )
  }

  const navGroup = (item, index) => {
    const { component: Component, name, icon, items } = item
    return (
      <Component compact as="div" key={index} toggler={navLink(name, icon)}>
        {items?.map((subItem, subIndex) =>
          subItem.items ? navGroup(subItem, subIndex) : navItem(subItem, subIndex),
        )}
      </Component>
    )
  }

  return (
    <div className="sidebar-custom">
      <CSidebarNav as={SimpleBar} className="sidebar-nav">
        {items &&
          items.map((item, index) => (item.name !== 'Help Center' ? navItem(item, index) : null))}
      </CSidebarNav>

      <div className="sidebar-footer help-center-item">
        {items.map((item, index) => (item.name === 'Help Center' ? navItem(item, index) : null))}
      </div>
    </div>
  )
}

AppSidebarNav.propTypes = {
  items: PropTypes.arrayOf(PropTypes.object).isRequired,
  openHelpCenterModal: PropTypes.func.isRequired,
}

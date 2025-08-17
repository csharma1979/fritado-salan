import React, { useState, useEffect, useRef } from 'react'
import {
  CContainer,
  CDropdown,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CHeader,
  CHeaderNav,
  CHeaderToggler,
} from '@coreui/react'
import { useDispatch, useSelector } from 'react-redux'
import { IoMdAdd } from 'react-icons/io'
import { AppHeaderDropdown } from './header/index'
import { fetchDomainData } from '../../slice/domianSlice'
import { IoMenu } from 'react-icons/io5'

const AppHeader = ({ sidebarShow, setSidebarShow }) => {
  const headerRef = useRef()
  const dispatch = useDispatch()
  const { domainData, loading, error } = useSelector((state) => state.domain)

  useEffect(() => {
    document.addEventListener('scroll', () => {
      headerRef.current &&
        headerRef.current.classList.toggle('shadow-sm', document.documentElement.scrollTop > 0)
    })
    const token = localStorage.getItem('token')
    if (token && !domainData) {
      dispatch(fetchDomainData(token))
    }
  }, [])

  return (
    <CHeader position="sticky" className="mb-4 p-0" ref={headerRef}>
      <CContainer className="" fluid style={{ padding: '0 2rem' }}>
        <CHeaderToggler
          onClick={() => setSidebarShow(!sidebarShow)}
          className="d-flex"
          style={{ color: '#004a66 ', backgroundColor: 'transparent' }}
        >
          <IoMenu size={30} />
        </CHeaderToggler>
        <CHeaderNav className="d-flex align-items-center ms-3">
          <CDropdown className="pe-2">
            <CDropdownToggle color="white" className="text-dark fw-semibold fs-5">
              <span>{domainData?.domainName || ''}</span>
            </CDropdownToggle>
            <CDropdownMenu>
              <CDropdownItem href="#">
                Add Project{' '}
                <span>
                  <IoMdAdd size={24} />
                </span>
              </CDropdownItem>
            </CDropdownMenu>
          </CDropdown>
        </CHeaderNav>

        <CHeaderNav className="ms-auto">
          <AppHeaderDropdown />
        </CHeaderNav>
      </CContainer>
    </CHeader>
  )
}

export default AppHeader

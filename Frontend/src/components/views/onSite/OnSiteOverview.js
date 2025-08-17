import React, { useState } from 'react'
import OnSiteCode from './OnSiteCode'
import { fetchPageSpeedData, getDomianName } from '../../services/BusinessDomain/domain'
import { BiMobile } from 'react-icons/bi'
import PageSpeedCardMobile from './OnSitePageSpeedInsights/PageSpeedCardMobile'
import PageSpeedCardDesktop from './OnSitePageSpeedInsights/PageSpeedCardDesktop'
import { LuLaptop2 } from 'react-icons/lu'
import { useSelector } from 'react-redux'

const Overview = () => {
  const [activeTab, setActiveTab] = useState('mobile')
  const [mobileData, setMobileData] = useState(null)
  const [desktopData, setDesktopData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const { domainData } = useSelector((state) => state.domain)
  let fullUrl = domainData?.fullUrl

  const PageSpeedApiKey = 'AIzaSyCHCEQO7ge4Rs6ABVtlcOWiejNFp5T9LWI'

  const fetchData = async () => {
    //  const modifiedUrlInput = `https://infosys.com`
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      if (!token) {
        throw new Error('Token not found')
      }
      // 🔁 Fallback: If Redux domainData doesn't exist, fetch it manually
      if (!fullUrl) {
        const domain = await getDomianName(token)
        fullUrl = domain?.fullUrl

        if (!fullUrl) throw new Error('Domain URL could not be fetched')
      }

      const mobileData = await fetchPageSpeedData(fullUrl, PageSpeedApiKey, 'mobile')
      // console.log(mobileData, 'coming from onsite overview mobile view')
      setMobileData(mobileData)

      const desktopData = await fetchPageSpeedData(fullUrl, PageSpeedApiKey, 'desktop')
      // console.log('Desktop Data:', desktopData)
      setDesktopData(desktopData)
    } catch (error) {
      console.log('pagespeed error', error)
      setError(error.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-fluid">
      <OnSiteCode />
      <div className="d-flex flex-column flex-md-row mx-2 my-3 py-2">
        <div className="">
          <div
            onClick={() => setActiveTab('mobile')}
            className={`menu-tab d-flex align-items-center px-3 border rounded me-2 py-2 ${activeTab === 'mobile' ? 'border-selected' : ''}`}
            style={{
              borderRadius: '5px',
              backgroundColor: activeTab === 'mobile' ? '#a4c5d1' : 'white',
              transition: 'background-color 0.3s, color 0.3s',
              cursor: 'pointer',
              color: activeTab === 'mobile' ? '#004a66 ' : 'black',
            }}
          >
            <span
              className="d-flex align-items-center justify-content-center"
              style={{ width: '100%' }}
            >
              <BiMobile size={24} />
              Mobile
            </span>
          </div>
        </div>
        <div className="">
          <div
            onClick={() => setActiveTab('desktop')}
            className={`menu-tab d-flex align-items-center px-3 border rounded me-2 py-2 ${activeTab === 'desktop' ? 'border-selected' : ''}`}
            style={{
              backgroundColor: activeTab === 'desktop' ? '#4992ad' : 'white',
              transition: 'background-color 0.3s, color 0.3s',
              cursor: 'pointer',
              color: activeTab === 'desktop' ? 'white' : 'black',
            }}
          >
            <span
              className="d-flex align-items-center justify-content-center"
              style={{ width: '100%' }}
            >
              <LuLaptop2 size={24} />
              Desktop
            </span>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-center  align-items-center ">
        {activeTab === 'mobile' && (
          <div className="centered-card mx-2">
            <PageSpeedCardMobile mobileData={mobileData} fetchData={fetchData} loading={loading} />
          </div>
        )}
        {activeTab === 'desktop' && (
          <div className="centered-card mx-2">
            <PageSpeedCardDesktop
              desktopData={desktopData}
              fetchData={fetchData}
              loading={loading}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default Overview

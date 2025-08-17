import React, { useState, useEffect } from 'react'
import { AiFillSave } from 'react-icons/ai'
import { BiDetail } from 'react-icons/bi'
import {
  saveAnalyticsPropertyId,
  fetchAnalyticsPropertyId,
  deleteAnalyticsPropertyId,
  getAnalyticsDataReporting,
  getActiveUsersLast30Minutes,
} from '../../../../services/ConnectWebsite/googleAnaytics'
import { SiGoogleanalytics } from 'react-icons/si'
import { Link } from 'react-router-dom'
import Breadcrumb from '../../../common/BreadCrumb'
import PageTitle from '../../../common/PageTitle'
import { toast } from 'react-hot-toast'

const AnalyticsPropertyId = () => {
  const [propertyId, setPropertyId] = useState('442854660')
  const [fetchedPropertyId, setFetchedPropertyId] = useState('')
  const [analyticsData, setAnalyticsData] = useState(null)
  const [activeUsers, setActiveUsers] = useState(null)
  const [buttonText, setButtonText] = useState('Save')

  useEffect(() => {
    const fetchPropertyId = async () => {
      try {
        const id = await fetchAnalyticsPropertyId()
        setFetchedPropertyId(id)
        setPropertyId(id)
        setButtonText(id ? 'Edit' : 'Save')
      } catch (error) {
        console.error('Failed to fetch Property ID', error)
      }
    }
    fetchPropertyId()
  }, [])

  const analyticsSetUpGuide = [
    { label: 'Step 1', value: 'Go to Google Analytics Admin' },
    { label: 'Step 2', value: 'Select the correct account and property (ID: 442822184)' },
    {
      label: 'Step 3',
      value: 'Navigate to Admin > Property Settings > Property Access Management',
    },
    { label: 'Step 4', value: 'Click "+ Add" then "Add users"' },
    { label: 'Step 5', value: 'Add the service account email below:' },
    { label: 'Email', value: 'fritado-anisha@fritado-platform.iam.gserviceaccount.com' },
    { label: 'Step 6', value: 'Assign the role "Viewer" or "Analyst" to the service account' },
    { label: 'Step 7', value: 'Save changes to grant access' },
    {
      label: '✅ Done',
      value: 'Your service account now has access to GA4 data via runReport API',
    },
  ]

  const handleSavePropertyId = async (event) => {
    event.preventDefault()
    try {
      const response = await saveAnalyticsPropertyId(propertyId)
      setFetchedPropertyId(propertyId)
      setButtonText('Edit')
      toast.success('Property ID saved successfully!')
      //console.log('Property ID saved successfully!', response)
    } catch (error) {
      console.error('Failed to save Property ID')
      toast.error('Failed to save Property ID')
    }
  }
  const handleDeletePropertyId = async () => {
    try {
      await deleteAnalyticsPropertyId()
      setFetchedPropertyId('')
      setButtonText('Save')
      alert('Property ID deleted successfully!')
    } catch (error) {
      console.error('Failed to delete Property ID')
    }
  }

  const handleFetchAnalyticsData = async () => {
    try {
      const data = await getAnalyticsDataReporting('30daysAgo', 'today')
      console.log(data, 'coming from FetchAnalyticsData')
      setAnalyticsData(data)
    } catch (error) {
      console.error('Failed to fetch analytics data')
    }
  }

  const handleFetchActiveUsers = async () => {
    try {
      const activeUserData = await getActiveUsersLast30Minutes()
      console.log(activeUserData, 'coming from FetchActiveUsers')
      setActiveUsers(data)
    } catch (error) {
      console.error('Failed to fetch active users')
    }
  }

  const handleInputChange = (e) => {
    setPropertyId(e.target.value)
    if (fetchedPropertyId !== e.target.value) {
      setButtonText('Save')
    }
  }
  return (
    <div className="container-fluid">
      <div className="inside-page-header ">
        <PageTitle Icon={SiGoogleanalytics} PageTitle="Google analytics setting" />

        <div className="breadcrumb-margin mt-md-0">
          <Breadcrumb />
        </div>
      </div>
      <section className="container">
        <div className="bg-white  page-height  p-4">
          <div className=" m-3 inside-page-bg flex-grow-1 border rounded d-flex flex-wrap gap-3">
            <div className=" p-3" style={{ flex: '1' }}>
              {analyticsSetUpGuide.map((detail, index) => (
                <div key={index}>
                  <p className="fs-6">
                    <strong>{detail.label}:</strong> {detail.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="inside-page-bg m-3 flex-grow-1 border rounded  mt-4 py-2">
            <form
              className="d-flex align-items-center justify-content-evenly px-3 mb-3 gap-3"
              onSubmit={handleSavePropertyId}
            >
              <div className="d-flex flex-column flex-grow-1">
                <label htmlFor="appId" className="d-flex flex-row align-items-center gap-1">
                  <span className="d-flex">
                    <BiDetail />
                  </span>
                  Property id
                </label>
                <input
                  type="text"
                  className="form-control py-2"
                  id="propertyId"
                  value={propertyId}
                  name="propertyId"
                  onChange={handleInputChange}
                  style={{ width: 'auto' }}
                />
              </div>
              <div>
                <button
                  className="btn-db  position-relative"
                  type="submit"
                  style={{ whiteSpace: 'nowrap', alignSelf: 'flex-end', top: '1.6rem' }}
                >
                  <AiFillSave size={20} />
                  <span className="ms-1">{buttonText}</span>
                </button>
              </div>
            </form>
            <div className="mx-4 my-4">
              <p
                className="p-3 my-5 fst-italic"
                style={{ border: '2px dashed #00000026', background: '#edf2f4' }}
              >
                The demo Google Analytics property Id (442854660) is currently active. To track your
                website traffic, please add your own Google Property ID. For assistance with
                integration, feel free to contact{' '}
                <strong>
                  {' '}
                  <Link to="https://fritado.com/" target="_blank">
                    support{' '}
                  </Link>
                </strong>{' '}
                or visit the link below for step-by-step guidance.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AnalyticsPropertyId

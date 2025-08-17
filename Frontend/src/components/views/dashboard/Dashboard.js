import React, { useState, useEffect, lazy } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import PaymentModal from '../BillingsAndPlans/Plans/PaymentModal'
import { CCard, CCardBody, CCardHeader, CCol, CProgress, CRow } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cibGoogle,
  cibFacebook,
  cibLinkedin,
  cibTwitter,
  cilUser,
  cilUserFemale,
} from '@coreui/icons'
import WidgetsBrand from '../widgets/WidgetsBrand'

const GoogleAnalyticsChart = lazy(() => import('./GoogleAnalyticsChart'))

import { userToken, setPaymentDetails } from '../../../slice/authSlice'
import { getBillingDetailsOfUser } from '../../services/BillingPlans-payment'

const Dashboard = () => {
  const progressGroupExample1 = [
    { title: 'Monday', value1: 34, value2: 78 },
    { title: 'Tuesday', value1: 56, value2: 94 },
    { title: 'Wednesday', value1: 12, value2: 67 },
    { title: 'Thursday', value1: 43, value2: 91 },
    { title: 'Friday', value1: 22, value2: 73 },
    { title: 'Saturday', value1: 53, value2: 82 },
    { title: 'Sunday', value1: 9, value2: 69 },
  ]

  const progressGroupExample2 = [
    { title: 'Male', icon: cilUser, value: 53 },
    { title: 'Female', icon: cilUserFemale, value: 43 },
  ]

  const progressGroupExample3 = [
    { title: 'Organic Search', icon: cibGoogle, percent: 56, value: '191,235' },
    { title: 'Facebook', icon: cibFacebook, percent: 15, value: '51,223' },
    { title: 'Twitter', icon: cibTwitter, percent: 11, value: '37,564' },
    { title: 'LinkedIn', icon: cibLinkedin, percent: 8, value: '27,319' },
  ]

  const user = useSelector((state) => state.auth.user)
  const paymentDetails = useSelector((state) => state.auth.paymentDetails)
  const [isModalOpen, setModalOpen] = useState(false)
  const [userDetails, setUserDetails] = useState(user)
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const isPaymentDueSoon = (paymentDetails) => {
    if (!paymentDetails?.paymentDueDate) return false
    const expirationDate = new Date(paymentDetails.paymentDueDate)
    const today = new Date()
    const diffDays = (expirationDate - today) / (1000 * 3600 * 24)
    return diffDays <= 5
  }

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search)
    const urlToken = queryParams.get('token')

    if (urlToken) {
      localStorage.setItem('token', urlToken)

      dispatch(userToken(urlToken))
    }
    if (!paymentDetails) {
      fetchPaymentDetails()
    } else if (isPaymentDueSoon(paymentDetails)) {
      const hasShownModal = sessionStorage.getItem('paymentModalShown')
      if (!hasShownModal) {
        setModalOpen(true)
        sessionStorage.setItem('paymentModalShown', 'true')
      }
    }
  }, [dispatch, paymentDetails])

  const fetchPaymentDetails = async () => {
    try {
      const trialRes = await getBillingDetailsOfUser()
      const paymentData = trialRes?.data?.data
      dispatch(setPaymentDetails(paymentData))
      if (isPaymentDueSoon(paymentData)) {
        const hasShownModal = sessionStorage.getItem('paymentModalShown')
        if (!hasShownModal) {
          setModalOpen(true)
          sessionStorage.setItem('paymentModalShown', 'true')
        }
      }
    } catch (error) {
      console.error('Failed to fetch payment details:', error)
    }
  }

  const closeModal = async () => {
    setModalOpen(false)
  }

  return (
    <>
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="">
            <PaymentModal
              isOpen={isModalOpen}
              onClose={closeModal}
              paymentDetails={paymentDetails}
              userDetails={userDetails}
            />
          </div>
        </div>
      )}
      <WidgetsBrand className="mb-4" withCharts />

      <h1 className="ms-4 ps-1">Traffic & Engagement Metrics</h1>
      <CCard className="mb-4">
        <CCardBody>
          <GoogleAnalyticsChart />
        </CCardBody>
      </CCard>

      <CRow>
        <CCol xs>
          <CCard className="mb-4">
            <CCardHeader>Traffic {' & '} Sales upcoming</CCardHeader>
            <CCardBody>
              <CRow>
                <CCol xs={12} md={6} xl={6}>
                  <CRow>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-info py-1 px-3">
                        <div className="text-body-secondary text-truncate small">New Clients</div>
                        <div className="fs-5 fw-semibold">0</div>
                      </div>
                    </CCol>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-danger py-1 px-3 mb-3">
                        <div className="text-body-secondary text-truncate small">
                          Recurring Clients
                        </div>
                        <div className="fs-5 fw-semibold">0</div>
                      </div>
                    </CCol>
                  </CRow>
                  <hr className="mt-0" />
                  {progressGroupExample1.map((item, index) => (
                    <div className="progress-group mb-4" key={index}>
                      <div className="progress-group-prepend">
                        <span className="text-body-secondary small">{item.title}</span>
                      </div>
                      <div className="progress-group-bars">
                        <CProgress thin color="info" value={item.value1} />
                        <CProgress thin color="danger" value={item.value2} />
                      </div>
                    </div>
                  ))}
                </CCol>
                <CCol xs={12} md={6} xl={6}>
                  <CRow>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-warning py-1 px-3 mb-3">
                        <div className="text-body-secondary text-truncate small">Pageviews</div>
                        <div className="fs-5 fw-semibold">0</div>
                      </div>
                    </CCol>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-success py-1 px-3 mb-3">
                        <div className="text-body-secondary text-truncate small">Organic</div>
                        <div className="fs-5 fw-semibold">0</div>
                      </div>
                    </CCol>
                  </CRow>

                  <hr className="mt-0" />

                  {progressGroupExample2.map((item, index) => (
                    <div className="progress-group mb-4" key={index}>
                      <div className="progress-group-header">
                        <CIcon className="me-2" icon={item.icon} size="lg" />
                        <span>{item.title}</span>
                        <span className="ms-auto fw-semibold">{item.value}%</span>
                      </div>
                      <div className="progress-group-bars">
                        <CProgress thin color="warning" value={item.value} />
                      </div>
                    </div>
                  ))}

                  <div className="mb-5"></div>

                  {progressGroupExample3.map((item, index) => (
                    <div className="progress-group" key={index}>
                      <div className="progress-group-header">
                        <CIcon className="me-2" icon={item.icon} size="lg" />
                        <span>{item.title}</span>
                        <span className="ms-auto fw-semibold">
                          {item.value}{' '}
                          <span className="text-body-secondary small">({item.percent}%)</span>
                        </span>
                      </div>
                      <div className="progress-group-bars">
                        <CProgress thin color="success" value={item.percent} />
                      </div>
                    </div>
                  ))}
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </>
  )
}

export default Dashboard

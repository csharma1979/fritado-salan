import React, { useState, useEffect, useCallback } from 'react'
import BillingPlans from './BillingPlans'
import { Link } from 'react-router-dom'
import {
  getBillingDetailsOfUser,
  //getPaymentDetails
} from '../../services/BillingPlans-payment'
// import { getUserDetails } from '../../services/Auth/AuthApi'
import { fetchAllPackages } from '../../services/Subscription/PackageManagerService'
import { formatDate } from '../../services/formatDate'
import { useDispatch, useSelector } from 'react-redux'
import { setPaymentDetails } from '../../../slice/authSlice'

const BillingAndPlans = () => {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const paymentDetails = useSelector((state) => state.auth.paymentDetails)
  const [paymentExpiryDate, setpaymentExpiryDate] = useState()
  const [paymentStatus, setPaymentStatus] = useState('Unpaid')
  const [showPayNow, setShowPayNow] = useState(false)
  const [userDetails, setUserDetails] = useState(user)
  const [plans, setPlans] = useState([])
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchHandler = useCallback(async () => {
    setLoading(true)
    try {
      let trialRes = {}
      if (!paymentDetails) {
        trialRes = await getBillingDetailsOfUser()
        console.log(trialRes , "bp")
        const userPaymentData = trialRes.data.data
        dispatch(setPaymentDetails(userPaymentData))
      } else {
        trialRes.data = { data: paymentDetails }
      }

      //  const trialRes = await getBillingDetailsOfUser()
      const PlanDetails = await fetchAllPackages()

      setPlans(PlanDetails.packages)

      const selectedPackage = PlanDetails.packages.find(
        (pkg) => pkg.packageName === trialRes.data.data.packageName,
      )
      setSelectedPlan(selectedPackage)

      const { paymentDueDate, paymentStatus } = trialRes.data.data

      setpaymentExpiryDate(paymentDueDate)

      // Calculate remaining days
      const remainingDays = Math.ceil(
        (new Date(paymentDueDate) - new Date()) / (1000 * 60 * 60 * 24),
      )

      // Determine payment status
      if (paymentStatus === true || paymentStatus === 'Paid') {
        setPaymentStatus('Paid')
        setShowPayNow(false)
      } else if (remainingDays < 15) {
        setPaymentStatus('Unpaid')
        setShowPayNow(true)
      } else {
        setShowPayNow(false)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }, [dispatch, paymentDetails])

  useEffect(() => {
    fetchHandler()
  }, [fetchHandler])

  return (
    <div className="container-fluid">
      <BillingPlans />

      <div className="container">
        <div className="page-height p-4">
          <div className="d-flex flex-column">
            <div className="d-flex flex-row mb-3 justify-content-between align-items-center">
              <div>
                {userDetails?.accountStatus === 'Inactive' ? (
                  <p className="mb-0 me-2 ">
                    Your subscription to the {selectedPlan?.packageName} Plan has expired due to an
                    unsuccessful payment. Access to premium features has been paused. Please update
                    your payment details and renew your plan to continue enjoying uninterrupted
                    services.
                  </p>
                ) : (
                  <p className="mb-0 me-2">
                    Your <strong>{selectedPlan?.packageName} </strong> Plan expire on{' '}
                    <strong>{formatDate(paymentExpiryDate)} </strong>. Renew or upgrade before then
                    to avoid service interruptions.
                  </p>
                )}
              </div>
              <div className="d-flex flex-column">
                {showPayNow && (
                  <Link to="/select-subscription" className="mt-0">
                    <button className=" btn-db my-0 ">
                      {loading ? 'Loading...' : paymentStatus === 'Paid' ? 'Paid' : 'Select plan'}
                    </button>
                  </Link>
                )}
                <span className="text-center">
                  {selectedPlan?.packagePrice} / {selectedPlan?.validity}
                </span>
              </div>
            </div>
            <div className="d-flex flex-column">
              <span>
                You have been one of our valued customers since {formatDate(userDetails?.createdAt)}
                .
              </span>
              <span>
                Account status : <span className="text-success">{userDetails?.accountStatus}</span>
              </span>
            </div>
          </div>
          <div className="my-3">
            <div className="inside-page-bg m-3 border px-4 py-3  rounded">
              <div className="d-flex justify-content-between align-items-center ">
                <div>
                  <h3 className="fw-bold m-0">Current plan - {selectedPlan?.packageName}</h3>
                  <p className="mt-2 text-secondary">
                    Validity - {selectedPlan?.validity} <br />
                    Plan pricing - {selectedPlan?.packagePrice}{' '}
                  </p>
                </div>

                <Link to="/select-subscription" className="mt-0">
                  <button className="btn-db mt-0">Change plan</button>
                </Link>
              </div>
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center">
                <div className="mb-3 mb-sm-0">
                  <h4 className="">Included with Fritdao {selectedPlan?.packageName} plan:</h4>

                  <table className="custom-table">
                    <tbody>
                      <tr>
                        <td>AI-Driven Blog Creation and Hassle-Free Posting:</td>
                        <td>{selectedPlan?.blogPost}</td>
                      </tr>
                      <tr>
                        <td>AI-Powered Keyword Research for Maximum Visibility:</td>
                        <td>{selectedPlan?.keywordResearch}</td>
                      </tr>
                      <tr>
                        <td>Smart Social Media Automation for Brand Growth:</td>
                        <td>{selectedPlan?.socialMediaAutomation}</td>
                      </tr>
                      <tr>
                        <td>Seamless Integration with 7000+ Applications:</td>
                        <td>{selectedPlan?.seamlessIntegration}</td>
                      </tr>
                      <tr>
                        <td>Website Performance Testing and Monitoring:</td>
                        <td>{selectedPlan?.performanceTesting}</td>
                      </tr>
                      <tr>
                        <td>24/7 Customer Support:</td>
                        <td>Unlimited</td>
                      </tr>
                      <tr>
                        <td>Unified Analytics Dashboard:</td>
                        <td>{selectedPlan?.analyticsDashboard}</td>
                      </tr>
                      <tr>
                        <td>Effortless Video Creation and Instant Auto-Posting:</td>
                        <td>{selectedPlan?.videoCreation || 'NA'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BillingAndPlans

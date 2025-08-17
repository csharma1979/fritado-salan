import { useState, useCallback, useEffect } from 'react'
import { getBillingDetailsOfUser, getPaymentDetails } from '../../../services/BillingPlans-payment'
import { getUserDetails } from '../../../services/Auth/AuthApi'
import { fetchAllPackages } from '../../../services/Subscription/PackageManagerService'
import axios from 'axios'
import { BILLING_PLANS_PAYMENT } from '../../../services/APIURL/Apis'

const usePaymentData = () => {
  const [trialDate, setTrialDate] = useState()
  const [userDetails, setUserDetails] = useState({})
  const [plans, setPlans] = useState([])
  const [paymentDetails, setPaymentDetails] = useState([])

  const fetchBillingData = useCallback(async () => {
    try {
      const trialRes = await getBillingDetailsOfUser()

      const paymentRes = await getPaymentDetails()
      const userResponse = await getUserDetails()
      const PlanDetails = await fetchAllPackages()
      setUserDetails(userResponse)
      setPlans(PlanDetails.packages)
      const { data } = paymentRes.data

      setPaymentDetails(data)

      const { freeTrialEndDateFormatted } = trialRes.data.data
      setTrialDate(freeTrialEndDateFormatted )
    } catch (error) {
      console.log(error, 'Error in checkout')
    }
  }, [])

  // Call `fetchBillingData` once when the component using this hook mounts
  useEffect(() => {
    fetchBillingData()
  }, [fetchBillingData])

  const downloadInvoice = async (paymentId) => {
    const downloadUrl = `${BILLING_PLANS_PAYMENT.DOWNLOAD_INVOICE}/${paymentId}`
    try {
      const response = await axios.get(downloadUrl, {
        responseType: 'blob', 
      })

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `invoice-${paymentId}.pdf`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error('Error downloading invoice:', error)
    }
  }

  return {
    userDetails,
    plans,
    trialDate,
    paymentDetails,
    fetchBillingData,
    downloadInvoice,
  }
}

export default usePaymentData

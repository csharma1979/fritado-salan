import axios from 'axios'
import { BILLING_PLANS_PAYMENT } from '../services/APIURL/Apis'
const BASE_URL = process.env.REACT_APP_BASE_URL

export const getBillingDetailsOfUser = async (req, res) => {
  const trailDateUrl = `${BILLING_PLANS_PAYMENT.GET_TRIAL_DATE}`
  try {
    const token = localStorage.getItem('token')
   
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const trialDateResponse = await axios.get(trailDateUrl, config)

    return trialDateResponse
  } catch (error) {
    console.log(error, 'Error while fetching trial date')
  }
}

export const getPaymentDetails = async (req, res) => {
  const fetchPaymentUrl = `${BILLING_PLANS_PAYMENT.GET_PAYMENT_DETAILS}`
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const paymentDetails = await axios.get(fetchPaymentUrl, config)

    return paymentDetails
  } catch (error) {
    console.log(error, 'Error while fetching payment details')
  }
}

// update users account validity by admin
export const updateBillingPlanDetails = async (billingPlanId, userId, packageName) => {
  const updateBillingPlanUrl = `${BILLING_PLANS_PAYMENT.UPDATE_BILLING_BY_ADMIN}/billing-plans/${billingPlanId}/user/${userId}`

  try {
    const response = await axios.put(updateBillingPlanUrl, { packageName })
    return response.data
  } catch (error) {
    console.error('Error while updating billing plan details:', error)
    throw error
  }
}

//update billing db and account status when user select plan --> to be modify when payment integration happens
export const updateBillingStatus = async (packageName, paymentDate) => {
  try {
    const apiUrl = `${BILLING_PLANS_PAYMENT.UPDATE_BILL_ACCOUNT}`
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
    // Construct the payload
    const payload = {
      packageName,
      paymentDate,
    }

    // Make the POST request
    const response = await axios.post(apiUrl, payload, config)

    return response.data
  } catch (error) {
    console.error('Error updating billing status:', error.response?.data || error.message)
  }
}


export const deleteUserPaymentEntry = async(paymentId)=>{
  const url = `${BILLING_PLANS_PAYMENT.DELETE_USER_PAYMENT_ENTRY}/${paymentId}`
  return await axios.delete(url)
}
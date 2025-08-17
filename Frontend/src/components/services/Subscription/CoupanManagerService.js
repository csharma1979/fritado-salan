import axios from 'axios'
import { COUPAN_MANAGER } from '../APIURL/Apis'

// Fetch All Coupons
export const getCoupons = async () => {
  try {
    const response = await axios.get(`${COUPAN_MANAGER.GET_ALL_COUPAN}`)
    return response.data
  } catch (error) {
    console.error('Error fetching coupons:', error)
    return []
  }
}

export const createCoupon = async (couponData) => {
  try {
    const response = await axios.post(`${COUPAN_MANAGER.CREATE_COUPAN}`, couponData)
    return response.data
  } catch (error) {
    console.error('Error creating coupon:', error)
  }
}
// Delete a Coupon
export const deleteCoupon = async (code) => {
  try {
    await axios.delete(`${COUPAN_MANAGER.DELETE_EACH_COUPAN}/${code}`)
  } catch (error) {
    console.error('Error deleting coupon:', error)
  }
}

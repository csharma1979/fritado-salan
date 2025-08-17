import { useState, useEffect } from 'react'
import { fetchUserInfo, deleteUser } from '../../../services/Subscription/UsermanagerService'
import { updateBillingPlanDetails } from '../../../services/BillingPlans-payment'

export const useUserManagerCustomHook = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const getUserInfo = async () => {
      try {
        const response = await fetchUserInfo()

        if (response.success) {
          setUsers(response.users.filter((user) => user.role === 'user'))
        } else {
          throw new Error('Failed to fetch user data')
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    getUserInfo()
  }, [])

  const handleDeleteUser = async (userId) => {
    try {
      const response = await deleteUser(userId)

      setUsers((prevUsers) => {
        const updatedUsers = prevUsers.filter((user) => user._id !== userId)

        return updatedUsers
      })
    } catch (err) {
      setError(err.message)
    }
  }

  const handleUpdateBillingPlan = async (billingPlanId, userId, packageName) => {
    try {
      const response = await updateBillingPlanDetails(billingPlanId, userId, { packageName })
      if (response.success) {
        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user._id === userId
              ? { ...user, billingAndPlans: response.updatedBillingAndPlans }
              : user,
          ),
        )
      }
      return response
    } catch (err) {
      setError(err.message)
    }
  }

  return {
    users,
    setUsers,
    loading,
    error,
    handleDeleteUser,
    handleUpdateBillingPlan,
  }
}

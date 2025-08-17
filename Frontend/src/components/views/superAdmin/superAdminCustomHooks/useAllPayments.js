import { useEffect, useState } from 'react'
import { getAllUsersPayments } from "../../../services/Auth/AuthApi"

export const useAllPayments = () => {
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await getAllUsersPayments()

        if (response?.data.success) {
          setData(response?.data.data)
          setTotal(response?.data.total)
        } else {
          setError(response.data.message || 'Failed to load data')
        }
      } catch (err) {
        console.error('Error fetching payments:', err)
        setError(err.response?.data?.message || 'Something went wrong')
      } finally {
        setLoading(false)
      }
    }

    fetchPayments()
  }, [])

  return { data, total, loading, error }
}

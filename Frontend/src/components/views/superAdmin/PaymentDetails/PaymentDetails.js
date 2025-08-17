import React, { useState, useEffect } from 'react'
import PaymentDetailsCard from './PaymentDetailsCard'
import { FaReceipt } from 'react-icons/fa'
import { useAllPayments } from '../superAdminCustomHooks/useAllPayments'
const headers = [
  '#',
  'Payment Date',
  'Username',
  'Email',
  'Customer ID',
  'Package',
  'Status',
  'Amount',
  'Transaction ID',
  'Action',
]

const PaymentDetails = () => {
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [localData, setLocalData] = useState([])

  const { data, total, loading } = useAllPayments()


  useEffect(() => {
    setLocalData(data)
  }, [data])

  const handleDelete = (deletedId) => {
    setLocalData((prev) => prev.filter((item) => item._id !== deletedId))
  }
  return (
    <div>
      <PaymentDetailsCard
        icon={<FaReceipt size={34} />}
        heading={'Payment Details'}
        headers={headers}
        data={data}
        onDelete={handleDelete}
      />
    </div>
  )
}

export default PaymentDetails

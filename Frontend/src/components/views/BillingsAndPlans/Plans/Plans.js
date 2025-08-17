import React, { useState, useEffect } from 'react'
import BillingPlans from '../BillingPlans'
import PlanCard from './PlanCard'
import { useSelector } from 'react-redux'
import { fetchAllPackages } from '../../../services/Subscription/PackageManagerService'
import { getBillingDetailsOfUser } from '../../../services/BillingPlans-payment'


const Plans = () => {
  const [data, setData] = useState([])
  const [openIndex, setOpenIndex] = useState([])
  const [selectedPlan, setSelectedPlan] = useState('')
  // const paymentDetails = useSelector((state) => state.auth.paymentDetails)
  
  // const user = useSelector((state) => state.auth.user)
  // const [userDetails, setUserDetails] = useState(user)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const trialRes = await getBillingDetailsOfUser()

        const packageRes = await fetchAllPackages()

        setData(packageRes.packages)

        const selectedPackage = packageRes.packages.find(
          (pkg) => pkg.packageName === trialRes.data.data.packageName,
        )
        setSelectedPlan(selectedPackage?.packageName || '')
      } catch (error) {
        console.error('Error fetching packages:', error)
      }
    }
    fetchData()
  }, [])

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan.packageName)
  }

  if (data.length === 0) {
    return <div>Loading...</div>
  }

  return (
    <div className="container-fluid">
      <BillingPlans />
      <div className="container ">
        <div className=" page-height pricing-container pricing-div bg-white ">
          {data.map((pkg, index) => (
            <PlanCard
              key={pkg._id}
              index={index}
              openIndex={openIndex}
              setOpenIndex={setOpenIndex}
              packageName={pkg.packageName}
              packagePrice={pkg.packagePrice}
              validity={pkg.validity}
              handleSelectPlan={handleSelectPlan}
              isSelected={selectedPlan === pkg.packageName}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Plans

import React from 'react'
import MenuHeader from '../common/MenuHeader'
import { RiMoneyDollarBoxFill } from 'react-icons/ri'
import PageTitle from '../common/PageTitle'

const BillingPlansabsName = [
  { id: '1', title: 'Overview', path: '/billing-and-plan' },
  { id: '2', title: 'Plans', path: '/select-subscription' },
  { id: '3', title: 'Payment History', path: '/payment-history' },
]
const BillingPlans = () => {
  return (
    <div>
      <PageTitle Icon={RiMoneyDollarBoxFill} PageTitle="Billing & Plan" />

      <MenuHeader tabsName={BillingPlansabsName} />
    </div>
  )
}

export default BillingPlans

import React from 'react'
import MenuHeader from '../common/MenuHeader'
import PageTitle from '../common/PageTitle'
import { BiSolidUserAccount } from 'react-icons/bi'

const OnBoardingtabsName = [
  { id: '1', title: 'Business Insights', path: '/business-profile' },
  { id: '2', title: 'Keywords', path: '/business-profile/keywords' },
  { id: '3', title: 'Products & Services', path: '/business-profile/product-service' },
]
const OnBoardingMenu = () => {
  return (
    <div className="">
      <PageTitle Icon={BiSolidUserAccount} PageTitle="Onboarding" />

      <MenuHeader tabsName={OnBoardingtabsName} />
    </div>
  )
}

export default OnBoardingMenu

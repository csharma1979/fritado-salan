import React from 'react'
import { FaRegUserCircle } from 'react-icons/fa'
import PageTitle from '../common/PageTitle'
import AccountDetails from './AccountDetails'

const Profile = () => {
  return (
    <div className='container-fluid'>
    
      <PageTitle Icon={FaRegUserCircle} PageTitle="Accounts & Security" />
      <AccountDetails />
      
    </div>
  
  )
}

export default Profile

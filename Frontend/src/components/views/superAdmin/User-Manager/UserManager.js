import React from 'react'
import { HiOutlineUserGroup } from 'react-icons/hi'
import UserManagerCard from './UserManagerCard'
import { useUserManagerCustomHook } from '../superAdminCustomHooks/userManagerCustomHooks'

const UserManager = () => {
  const { users, loading, error, handleDeleteUser, handleUpdateBillingPlan } =
    useUserManagerCustomHook()

  const headersForPage1 = [
    '#',

    'Avatar',
    'Name',
    'Email',
    'Contact',
    'Country',
    'Domain',
    'Customer ID',
    'Pacakge',
    'Status',
    'Registered',
    'Expiry',
    'Lastlogin',
    'IP',
    'Action',
  ]

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  return (
    <div>
      <UserManagerCard
        icon={<HiOutlineUserGroup size={34} />}
        heading={'User Manager'}
        data={users}
        headers={headersForPage1}
        handleDeleteUser={handleDeleteUser}
        handleUpdateBillingPlan={handleUpdateBillingPlan}
      />
    </div>
  )
}

export default UserManager

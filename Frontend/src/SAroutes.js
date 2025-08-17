import React, { lazy } from 'react'

const AdminDashboard = lazy(() => import('./components/views/superAdmin/SADasboard/AdminDashboard'))
const Prompts = lazy(() => import('./components/views/superAdmin/Prompts/Prompts'))
const UserManager = lazy(() => import('./components/views/superAdmin/User-Manager/UserManager'))
const TempUserManager = lazy(
  () => import('./components/views/superAdmin/TempUsersManager/TempUserManager'),
)
const CoupanManager = lazy(() => import('./components/views/superAdmin/AddCoupan/CoupanManager'))
const PackageManager = lazy(
  () => import('./components/views/superAdmin/PackageManager/PackageManager'),
)
const PackageEditForm = lazy(
  () => import('./components/views/superAdmin/PackageManager/PackageEditForm'),
)
const PackageManagerAddForm = lazy(
  () => import('./components/views/superAdmin/PackageManager/PackageManagerAddForm'),
)
const PaymentDetails = lazy(
  () => import('./components/views/superAdmin/PaymentDetails/PaymentDetails'),
)

export const SAroutes = [
  { path: '/admin-dashboard', name: 'AdminDashboard', element: AdminDashboard },
  { path: '/prompts', name: 'Prompts', element: Prompts },
  { path: '/admin/user-manager', name: 'UserManager', element: UserManager },
  { path: '/admin/temp-user-manager', name: 'TempUserManager', element: TempUserManager },
  { path: '/admin/coupan-manager', name: 'CoupanManager', element: CoupanManager },
  { path: '/admin/package-manager', name: 'PackageManager', element: PackageManager },
  { path: '/admin/package-edit-form', name: 'PackageEditForm', element: PackageEditForm },
  {
    path: '/admin/package-manager-add-package',
    name: 'PackageManagerAddForm',
    element: PackageManagerAddForm,
  },
  { path: '/admin/payment-details', name: 'PaymentDetails', element: PaymentDetails },
]

export default SAroutes

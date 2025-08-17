import React, { useState, useEffect } from 'react'
import { IoMdAddCircleOutline } from 'react-icons/io'
import { Link } from 'react-router-dom'
import { FaTrash } from 'react-icons/fa'
import {
  getCoupons,
  deleteCoupon,
  createCoupon,
} from '../../../services/Subscription/CoupanManagerService'
import { formatDate } from '../../../services/Subscription/UsermanagerService'
import CouponModal from './CoupanModal'

const CoupanManager = () => {
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const headers = ['#', 'Code', 'Discount Amount', 'Start Date', 'Expiry Date', 'Actions']

  // Fetch Coupons from API
  useEffect(() => {
    const fetchCoupons = async () => {
      setLoading(true)
      try {
        const response = await getCoupons() // Fetch coupons
        if (response) {
          setCoupons(response)
        } else {
          console.warn('No coupons found in API response')
        }
      } catch (err) {
        console.error('Error fetching coupons:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchCoupons()
  }, [])

  // Delete Coupon
  const handleDelete = async (code) => {
    if (window.confirm(`Are you sure you want to delete the coupon: ${code}?`)) {
      try {
        await deleteCoupon(code)
        setCoupons(coupons.filter((coupon) => coupon.code !== code)) // Remove from UI
      } catch (err) {
        console.error('Error deleting coupon:', err)
      }
    }
  }

  // Add Coupon to DB
  const handleAddCoupon = async (coupon) => {
    try {
      const response = await createCoupon(coupon)
      setCoupons([...coupons, response])
      setShowModal(false)
    } catch (err) {
      console.error('Error adding coupon:', err)
    }
  }

  return (
    <div className="mx-4">
      <div className="d-sm-flex" style={{ marginLeft: '0px', marginBottom: '10px' }}>
        <div className="d-flex flex-row">
          <h1 className="text-dark fw-normal pe-3">Coupon Management</h1>
          <Link to="#">
            <button
              className="mt-0 border rounded px-2 py-2 align-items-center"
              onClick={() => setShowModal(true)}
            >
              <span className="pe-2">
                <IoMdAddCircleOutline size={24} /> Add New Coupan
              </span>
            </button>
          </Link>
        </div>
      </div>

      {/* Table Section */}
      <div className="container bg-white border my-4">
        <div className="p-4">
          {/* Search Bar */}
          <div>
            <input
              type="search"
              placeholder="Search"
              className="border border-light-subtle rounded px-2 py-1"
            />
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="text-center my-3">Loading coupons...</div>
          ) : (
            <div className="table-responsive">
              <table className="table border rounded table-bordered my-3">
                <thead>
                  <tr>
                    {headers.map((header, index) => (
                      <th key={index}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {coupons.length > 0 ? (
                    coupons.map((coupon, index) => (
                      <tr key={coupon.code}>
                        <td>{index + 1}</td>
                        <td>{coupon.code}</td>
                        <td>{coupon.discountAmount}</td>
                        <td>{formatDate(coupon.startDate)}</td>
                        <td>{formatDate(coupon.expiryDate)}</td>
                        <td>
                          <span
                            onClick={() => handleDelete(coupon.code)}
                            className="d-flex justify-content-center"
                          >
                            <FaTrash color="red" />
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center">
                        No Coupons Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <CouponModal show={showModal} onClose={() => setShowModal(false)} onSave={handleAddCoupon} />
    </div>
  )
}

export default CoupanManager

import React, { useState } from 'react'
import { TiTick } from 'react-icons/ti'
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io'
import { updateBillingStatus } from '../../../services/BillingPlans-payment'
import { planData } from '../../data/billingPlansData'
import { useNavigate } from 'react-router-dom'
import PaypalButton from './PaypalButton'
import { useSelector } from 'react-redux'

import CoupanValidityModal from './CoupanValidityModal'

const PlanCard = ({
  packageName,
  packagePrice,
  validity,
  index,
  openIndex,
  setOpenIndex,
  handleSelectPlan,
  isSelected,
}) => {
  const isOpen = openIndex.includes(index)
  const isDisabled = index === 2
  const navigate = useNavigate()
  const [showPayPal, setShowPayPal] = useState(false)
  const user = useSelector((state) => state.auth.user)
  const [couponCode, setCouponCode] = useState('')
  const [discountAmount, setDiscountAmount] = useState(0)
  const [finalAmount, setFinalAmount] = useState(parseFloat(packagePrice))
  const [showCouponModal, setShowCouponModal] = useState(false)

  const togglePlanDetails = () => {
    if (isOpen) {
      setOpenIndex(openIndex.filter((i) => i !== index))
    } else {
      setOpenIndex([...openIndex, index])
    }
  }
  // user selects a plan, this triggers the parent function to handle the update
  const handlePlanSelection = async () => {
    if (isDisabled) return
    setShowPayPal(true)
  }

  const planDataForCurrent = planData[index]
  return (
    <div className={`planCard ${isOpen ? 'open' : ''}`}>
      <div className="plan-card-container">
        <div className="planCardWrapper">
          <div className="PlanCard_PriceBlock">
            <p className="PlanCard_planName">{packageName}</p>
            <span className="PlanCard_planUseDescription">
              Designed for small and medium enterprises to automate SEO services efficiently
            </span>
            <div className="PlanCard_planCardPrice">
              <div className="PlanCard_optionPrice">
                <span className="PlanCard_priceSymbol">$</span>
                <h1 className="PlanCard_price heading mb-0 fs-1">{packagePrice}</h1>
                <div className="PlanCard_mm_yy">
                  <span className="PlanCard_perMonth">/mo</span>
                </div>
              </div>
            </div>
            <p className=" PlanCard_priceDescription">Validity {validity} </p>
          </div>

          {/* Coupon code ui */}
          <div className="PlanCard_PriceBlock">
            <p
              className=" fw-semibold text-center PlanCard_priceDescription"
              onClick={() => setShowCouponModal(true)}
              style={{ cursor: 'pointer' }}
            >
              Apply coupon
            </p>

            <p>Discount: ${discountAmount}</p>
            <p>Final Price: ${finalAmount}</p>
          </div>
          {showCouponModal && (
            <div className="modal-overlay">
              <CoupanValidityModal
                couponCode={couponCode}
                setCouponCode={setCouponCode}
                setDiscountAmount={setDiscountAmount}
                setFinalAmount={setFinalAmount}
                packagePrice={packagePrice}
                closeModal={() => setShowCouponModal(false)}
              />
            </div>
          )}

          <button
            className={`btn-db ${isSelected ? 'selected' : ''}`}
            style={{
              backgroundColor: isSelected ? 'green' : '',
              color: isSelected ? '#fff' : '',
            }}
            onClick={handlePlanSelection}
            disabled={isDisabled}
          >
            {isSelected ? (
              <>
                <TiTick size={20} /> Selected
              </>
            ) : (
              'Select Plan'
            )}
          </button>

          {showPayPal && (
            <PaypalButton
              //amount={parseFloat(packagePrice.replace(/[^0-9.]/g, ''))}
              amount={finalAmount}
              packageName={packageName}
              userId={user?._id}
              couponCode={couponCode}
              onSuccess={() => {
                handleSelectPlan({ packageName, packagePrice })
                navigate('/billing-and-plan')
              }}
            />
          )}

          <div className="PlanCard_descWrapper"></div>

          <div className="PlanCard_desktopDetails">
            <div
              className="d-flex flex-row justify-content-between "
              style={{ borderBottom: '1px solid #c6d3e9' }}
            >
              <p className="PlanCard_planName">PLAN DETAILS</p>
              <span onClick={togglePlanDetails}>
                {' '}
                {isOpen ? <IoIosArrowUp size={20} /> : <IoIosArrowDown size={20} />}
              </span>
            </div>

            {isOpen && (
              <div>
                {planDataForCurrent?.planPoints.map((feature, index) => (
                  <div key={index} className="PlanCard_planFeatures">
                    <strong>{feature.title}</strong>
                    <div>
                      <span>{feature.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PlanCard

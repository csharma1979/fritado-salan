import { useEffect, useState } from 'react'
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js'
import axios from 'axios'
import { BILLING_PLANS_PAYMENT } from '../../../services/APIURL/Apis'

const PaypalButton = ({ amount, packageName, userId, couponCode, onSuccess }) => {
  const [clientID, setClientID] = useState('')

  useEffect(() => {
    setClientID(process.env.REACT_APP_PAYPAL_CLIENT_ID)
  }, [])

  const createOrder = async () => {
    try {
      const roundedAmount = parseFloat(amount).toFixed(2)
      const { data } = await axios.post(`${BILLING_PLANS_PAYMENT.CREATE_ORDER}`, {
        amount: roundedAmount,
      })

      return data.id
    } catch (error) {
      console.error('Error creating order:', error.response?.data || error.message)
      return null
    }
  }

  // Function to capture payment
  const capturePayment = async (data) => {
    try {
      const { data: captureData } = await axios.post(`${BILLING_PLANS_PAYMENT.CAPTURE_PAYMENT}`, {
        orderID: data.orderID,
        userId,
        couponCode,
        packageName,
      })
      //console.log('Payment Captured Successfully:', captureData)
      if (onSuccess) {
        onSuccess()
      }
    } catch (error) {
      console.error('Error capturing payment:', error.response?.data || error.message)
    }
  }

  if (!clientID) return <p>Loading PayPal...</p>

  return (
    <PayPalScriptProvider options={{ 'client-id': clientID }}>
      <PayPalButtons
        createOrder={createOrder}
        onApprove={async (data, actions) => {
          await capturePayment(data)
        }}
        onError={(err) => console.error('PayPal Checkout Error:', err)}
      />
    </PayPalScriptProvider>
  )
}

export default PaypalButton

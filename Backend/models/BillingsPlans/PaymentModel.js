const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  order_id: String,
  payment_id: String,
  paymentAmount: {
    type: String,
    default: null,
    //required:false,
  },
  paypal_fee: {
    currency: String,
    value: String,
  },
  net_amount: {
    currency: String,
    value: String,
  },
  payer: {
    payer_id: String,
    email: String,
    name: {
      first_name: String,
      last_name: String,
    },
    country_code: String,
  },
  shipping: {
    full_name: String,
    address_line_1: String,
    city: String,
    state: String,
    postal_code: String,
    country_code: String,
  },

  planName: {
    type: String,
  },
  paymentDate: {
    type: Date,
    default: null,
  },
  planStart: {
    type: Date,
  },
  paymentDueDate: {
    type: Date,
  },
  discountApplied: {
    type: String,
  },
  couponCode: {
    type: String,
  },
  paymentStatus: {
    type: String,
    enum: ["Unpaid", "Paid"],
    default: "Unpaid",
  },
});

const Payment = mongoose.model("Payment", paymentSchema);

module.exports = Payment;

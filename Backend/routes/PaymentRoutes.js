const express = require("express");
const router = express.Router();

const {
  getPaymentDetailsByUserId,
  createOrder,
  capturePayment,
  downloadInvoice,
  deletePaymentById
} = require("../controllers/BillingsAndPlans/Payment");

const { auth } = require("../middlewares/auth");

const {
  trialDateAndPaymentStatus,
  getBillingDetails,
  updateBillingPlanDetailsByAdmin,
  updateBillAndPaymentStatus,
} = require("../controllers/BillingsAndPlans/BillingPlans");

router.get("/fetching-payment-details", auth, getPaymentDetailsByUserId);

router.post("/trial-date", auth, trialDateAndPaymentStatus);
router.get("/getting-trial-date", auth, getBillingDetails);
router.put(
  "/billing-plans/:billingPlanId/user/:userId",
  updateBillingPlanDetailsByAdmin
);

router.post("/update/bill/account", auth, updateBillAndPaymentStatus);

//paypal payment routes
router.post("/create-order", createOrder);
router.post("/capture-payment", capturePayment);

//code to download invoice
router.get("/download-invoice/:paymentId", downloadInvoice);

router.delete('/user-payment/:paymentId', deletePaymentById);



module.exports = router;

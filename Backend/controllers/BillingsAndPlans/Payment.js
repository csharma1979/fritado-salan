const Payment = require("../../models/BillingsPlans/PaymentModel");
const axios = require("axios");
const { PAYPAL_API, generateAccessToken } = require("../../utils/paypal");
const BillingPlans = require("../../models/BillingsPlans/BillingPlan");
const User = require("../../models/User");
const { updateBillAndPaymentStatus } = require("./BillingPlans");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const emailContent = require("../../mail/emailContent");
const mailSender = require("../../utils/mailSender");
const emailTemplate = require("../../mail/templates/emailTemplate");
const mongoose = require('mongoose')

exports.getPaymentDetailsByUserId = async (req, res) => {
  try {
    const userId = req.user.id;

    const payments = await Payment.find({ userId: userId }).exec();

    if (payments.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Payment details not found for the user",
      });
    }

    return res.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error) {
    console.log(error, "Error while retrieving payment details");
    return res.status(500).json({
      success: false,
      message:
        "Error while retrieving payment details, please check backend code!",
    });
  }
};

//Paypal order creation
exports.createOrder = async (req, res) => {
  try {
    const accessToken = await generateAccessToken();
    const { amount } = req.body;

    const orderData = {
      intent: "CAPTURE",
      purchase_units: [{ amount: { currency_code: "USD", value: amount } }],
      application_context: {
        return_url: "http://localhost:30001/success",
        cancel_url: "http://localhost:30001/cancel",
      },
    };

    const response = await axios.post(
      `${PAYPAL_API}/v2/checkout/orders`,
      orderData,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error("Create Order Error:", error.response?.data || error.message);
    res.status(500).json({ error: "Error creating PayPal order" });
  }
};

// Capture PayPal Payment
exports.capturePayment = async (req, res) => {
  try {
    const accessToken = await generateAccessToken();
    const { orderID, userId, couponCode, packageName } = req.body;

    const response = await axios.post(
      `${PAYPAL_API}/v2/checkout/orders/${orderID}/capture`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    const paymentDetails = response.data;
    if (paymentDetails.status !== "COMPLETED") {
      return res.status(400).json({ error: "Payment not completed" });
    }

    const purchaseUnit = paymentDetails.purchase_units[0];
    const capture = purchaseUnit.payments.captures[0];
    const paymentDate = new Date(capture.create_time);

    // Call updateBillAndPaymentStatus to get correct dates
    let planStart, paymentDueDate, updatedPlanName;
    const updtedBillingPlan = await updateBillAndPaymentStatus(
      {
        body: { packageName, paymentDate },
        user: { id: userId },
      },
      {
        status: (code) => ({
          json: (response) => {
            // console.log("Billing update response:", response);
            planStart = response.planStart;
            paymentDueDate = response.paymentDueDate;
            updatedPlanName = packageName;
          },
        }),
      }
    );

    // Ensure we wait for the correct dates before saving payment
    if (!planStart || !paymentDueDate) {
      return res
        .status(500)
        .json({ error: "Failed to retrieve updated billing dates." });
    }

    // Now save the payment with correct planStart and paymentDueDate
    const newPayment = new Payment({
      userId: userId,
      order_id: paymentDetails.id,
      payment_id: capture.id,
      paymentAmount: capture.amount.value,
      paypal_fee: {
        currency: capture.seller_receivable_breakdown.paypal_fee.currency_code,
        value: capture.seller_receivable_breakdown.paypal_fee.value,
      },
      net_amount: {
        currency: capture.seller_receivable_breakdown.net_amount.currency_code,
        value: capture.seller_receivable_breakdown.net_amount.value,
      },
      payer: {
        payer_id: paymentDetails.payer.payer_id,
        email: paymentDetails.payer.email_address,
        name: {
          first_name: paymentDetails.payer.name.given_name,
          last_name: paymentDetails.payer.name.surname,
        },
        country_code: paymentDetails.payer.address.country_code,
      },
      shipping: {
        full_name: purchaseUnit.shipping.name.full_name,
        address_line_1: purchaseUnit.shipping.address.address_line_1,
        city: purchaseUnit.shipping.address.admin_area_2,
        state: purchaseUnit.shipping.address.admin_area_1,
        postal_code: purchaseUnit.shipping.address.postal_code,
        country_code: purchaseUnit.shipping.address.country_code,
      },
      paymentDate,
      couponCode, //  NEW: Store applied coupon
      paymentStatus: "Paid",
      planStart,
      paymentDueDate,
      planName: updatedPlanName,
    });

    await newPayment.save();

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Get email content from emailContent.js paymentConfirmationEmail
    const paymentEmail = emailContent.paymentConfirmationEmail; // Get the email template object
    const emailBodyContent = paymentEmail.body(
      user.firstname,
      user.lastname,

      newPayment.planName,
      newPayment.paymentAmount,
      newPayment.paypal_fee.currency,
      newPayment.paymentDate,

      newPayment.paymentDueDate
    );
    const emailBody = emailTemplate(paymentEmail.title, emailBodyContent);

    try {
      await mailSender(user.email, paymentEmail.title, emailBody);
    } catch (emailError) {
      console.log(
        "Failed to send payment confirmation email:",
        emailError.message
      );
    }

    return res.status(200).json({
      message: "Payment captured and records updated successfully.",
      newPayment,
    });
  } catch (error) {
    console.error(
      "Capture Payment Error:",
      error.response?.data || error.message
    );
    res.status(500).json({ error: "Error capturing PayPal payment" });
  }
};

const FormatDate = (date) => {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

exports.downloadInvoice = async (req, res) => {
  try {
    const { paymentId } = req.params;

    // Fetch payment details from DB
    const payment = await Payment.findOne({ _id: paymentId });

    if (!payment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    // Fetch user details using userId from Payment collection
    const user = await User.findById(payment.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const userIdPrefix = user.userId;

    // ✅ Generate Invoice ID
    const count = await Payment.countDocuments({ userId: payment.userId });
    const serialNumber = String(count).padStart(4, "0"); // e.g., 0001, 0002...
    const invoiceId = `Invoice-${userIdPrefix}-${serialNumber}`;

    // Set response headers for download
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${invoiceId}.pdf`
    );
    res.setHeader("Content-Type", "application/pdf");

    // Create PDF
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    doc.pipe(res);

    // 🔹 **Company Logo & Header**
    const logoPath = path.join(__dirname, "../../public/logo.png");
    doc.image(logoPath, 50, 40, { width: 100 });

    doc
      .fontSize(20)
      .text("Fritado Ai LLC", 400, 40, { align: "right" })
      .moveDown()
      .fontSize(10)
      .text("25623 Moreleigh Street,", 400, 65, { align: "right" })
      .text("Katy, TEXAS 77493 USA", 400, 80, { align: "right" })
      .text("Email: support@fritado.com", 400, 95, { align: "right" });

    doc.moveDown(2);

    // 🔹 **Properly Centered Invoice Title**
    const pageWidth = 550; // A4 width minus margins
    const textWidth = doc.widthOfString("INVOICE");
    const centerX = (pageWidth - textWidth) / 2;
    doc.fontSize(16).text("INVOICE", centerX, doc.y);

    doc.moveDown(2);

    // 🔹 **Billing & Invoice Details (Side by Side with Spacing)**
    const startY = doc.y; // Store initial Y position
    const billToX = 50;
    const invoiceDetailsX = 320;

    // **Billing Information (Left Side)**
    doc.fontSize(14).text("Bill To", billToX, startY);
    doc.moveDown(0.4);
    doc
      .fontSize(12)
      .text(
        `${payment.payer.name.first_name} ${payment.payer.name.last_name}`,
        billToX
      )
      .moveDown(0.2)
      .text(payment.payer.email, billToX)
      .moveDown(0.2)
      .text(
        `${payment.shipping.address_line_1}, ${payment.shipping.city}, ${payment.shipping.state}`,
        billToX
      )
      .moveDown(0.2)
      .text(
        `${payment.shipping.country_code} - ${payment.shipping.postal_code}`,
        billToX
      );

    // **Invoice Details (Right Side)**
    doc.fontSize(14).text("Invoice Details", invoiceDetailsX, startY);
    doc.moveDown(0.4);
    doc
      .fontSize(12)
      .text(`Invoice ID: ${invoiceId}`, invoiceDetailsX)
      .moveDown(0.2)
      .text(`Payment Date: ${FormatDate(payment.paymentDate)}`, invoiceDetailsX)
      .moveDown(0.2)
      .text(
        `Period: ${FormatDate(payment.planStart)} To ${FormatDate(
          payment.paymentDueDate
        )}`,
        invoiceDetailsX
      );

    doc.moveDown(2);

    // 🔹 **Table Header with Horizontal Line**
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke(); // Draw horizontal line above the table
    doc.moveDown(0.5);

    // **Column Positioning**
    const col1X = 50; // Description
    const col2X = 300; // Qty
    const col3X = 370; // Unit Price
    const col4X = 470; // Amount (Adjusted)

    // **Table Header (Properly Aligned)**
    const tableStartY = doc.y;
    doc
      .fontSize(12)
      .text("Description", col1X, tableStartY, { width: 200, align: "left" }) // Left-aligned
      .text("Qty", col2X, tableStartY, { width: 50, align: "center" }) // Centered
      .text("Unit Price", col3X, tableStartY, { width: 100, align: "center" }) // Centered
      .text("Amount", col4X, tableStartY, { width: 80, align: "right" }); // Right-aligned

    doc.moveDown(0.3);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke(); // Horizontal line below header
    doc.moveDown(0.5);

    // **Table Data**
    const tableDataY = doc.y;
    doc
      .fontSize(12)
      .text(`Plan: ${payment.planName}`, col1X, tableDataY, {
        width: 200,
        align: "left",
      })
      .text("1", col2X, tableDataY, { width: 50, align: "center" }) // Assuming single quantity for now
      .text(`$${payment.paymentAmount}`, col3X, tableDataY, {
        width: 100,
        align: "center",
      })
      .text(`$${payment.paymentAmount}`, col4X, tableDataY, {
        width: 80,
        align: "right",
      });

    doc.moveDown(2);

    // **Subtotal & Total Paid (Aligned in One Line)**
    const summaryX = 370;
    const amountX = 470;
    const summaryY = doc.y;

    doc
      .fontSize(12)
      .text("Subtotal:", summaryX, summaryY, { width: 100, align: "right" })
      .text(`$${payment.paymentAmount}`, amountX, summaryY, {
        width: 80,
        align: "right",
      });
    doc.moveDown(0.3);

    doc
      .fontSize(12)
      .text("Total Paid:", summaryX, summaryY + 20, {
        width: 100,
        align: "right",
      })
      .text(`$${payment.paymentAmount}`, amountX, summaryY + 20, {
        width: 80,
        align: "right",
      });

    doc.moveDown(2);

    // 🔹 **Footer**
    doc
      .fontSize(10)
      .text(
        "This receipt is automatically generated and does not require a signature.",
        50
      );

    // Finalize the document
    doc.end();
  } catch (error) {
    console.error("Error generating invoice:", error);
    res.status(500).json({ error: "Failed to generate invoice" });
  }
};

exports.deletePaymentById = async (req, res) => {
  try {
    const { paymentId } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(paymentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID format",
      });
    }

    // Attempt to delete the payment entry
    const deletedPayment = await Payment.findByIdAndDelete(paymentId);

    if (!deletedPayment) {
      return res.status(404).json({
        success: false,
        message: "Payment entry not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Payment deleted successfully",
      deletedPayment,
    });
  } catch (error) {
    console.error("Error deleting payment:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete payment",
      error: error.message,
    });
  }
};

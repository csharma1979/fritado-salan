module.exports = {
  welcomeEmail: {
    title: "Confirmation of Successfull Account Creation",
    body: (firstname, lastname, userId) => `
        <p>Dear ${firstname} ${lastname} (${userId}),</p>
        <p>Congratulations! Your account with Fritado Ai has been successfully created</p>
        <p>You can now log in using your email address and the password you set during registration. We are excited to have you as part of our community and look forward to serving you.</p>
        <p>If you have any questions or need assistance , please do not hesitate to contact our support team </p>
        <p>Best regards,</p>
        <p>Team Fritado</p>
        `,
  },
  resetPassword: {
    title: "Reset Password Request Instructions",
    body: (firstname, lastname, userId, resetLink) => `
        <p>Dear ${firstname} ${lastname} (${userId}), </p>
        <p>We received a request to reset your password for Fritado Ai. To proceed , please follow the instruction below:</p>
        <p>Click the link below to reset your password:</p>
        <a href="${resetLink}">Reset Password</a>
        <p>Follow the on-screen instructions to create a new password</>
        <p>If you did not request this, please ignore this email.Your account will remain secure, and no changes will be made</p>
        <p>For any assistance , feel free to contact our support team </p>
        <p>Best regards,</p>
         <p>Team Fritado</p>
        `,
  },
  resetPasswordConfirmation: {
    title: "Password Reset Confirmation",
    body: (firstname, lastname, userId) => `
        <p>Dear  ${firstname} ${lastname} (${userId}),</p>
        <p>We want to inform you that your password has been successfully reset.</p>
        <p>If you did not request this change, please contact our support immediately.</p>
        <p>Thank you for taking steps to keep your account secure </p>
        <p>Best regards,</p>
         <p>Team Fritado</p>
      `,
  },
  sendOtp: {
    title: "Email OTP for Account Creation",
    body: (otp) => `
        <p>Dear User,</p>
        <p>Welcome to Fritado Ai</p>
        <p>To complete your account creation , please use the following One-Time Password (OTP) to validate your email id</p>
        <p>Your OTP: <strong>${otp}</strong></p>
        <p>This code is valid for next 5 minutes.If you did not initiate this request , please ignore this email</p>
        <p>Thank you for choosing Fritado Ai , we are excited to have you with us!</p>
        <p>Best regards,</p>
         <p>Team Fritado</p>
        `,
  },
  changePasswordConfirmation: {
    title: "Password Update Confirmation",
    body: (firstname, lastname, userId) => `
        <p>Dear ${firstname} ${lastname} (${userId}),</p>
        <p>We would like to inform you that your password has been successfully updated.</p>
        <p>If you did not request this change, please contact our support immediately to secure your account.</p>
        <p>Thank you for choosing Fritado Ai.</p>
        <p>Best regards,</p>
        <p>Team Fritado</p>
        `,
  },
  helpCenterEmail: {
    title: "Help center message",
    body: (firstname, lastname, userId, message) => {
      return ` 
        <p>Dear Support Team,</p>
        <p>You have received a new message from ${firstname} ${lastname}.</p>
        <p>User ID: ${userId}</p>
        <p>Message:</p>
        <p>${message}</p>
        <p>Best regards,</p>
        <p>${firstname} ${lastname}</p>
      `;
    },
  },

  paymentConfirmationEmail: {
    title: "Payment Confirmation – Your Subscription is Active!",
    body: (
      firstName,
      lastName,
      
      planName,
      amount,
      currency,
      paymentDate,
     
      paymentDueDate
    ) => `
      <p>Dear ${firstName} ${lastName},</p>
    <p>Thank you for subscribing to ${planName} on Fritado! We have received your payment of ${amount} ${currency} successfully</p>
    <p><strong>Subscription Details:</strong></p>
    <p>Plan: <strong>${planName}</strong></p>
    <p>Amount Paid: <strong>${amount} ${currency}</strong></p>
     <p>Billing Cycle: Monthly/Yearly</strong></p>
    <p>Payment Date: <strong>${paymentDate.toDateString()}</strong></p>
    <p>Next Renewal Date: <strong>${paymentDueDate.toDateString()}</strong></p>
    <p>Your subscription is now active, and you can start enjoying all the features included in your plan</p>
    <p>If you have any questions or need assistance, feel free to reach out to our support team at support@fritado.com </p>
    <p>Best regards,</p>
    <p>Fritado Team</p>
    <p>
    `,
  },
};

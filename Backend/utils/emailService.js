const nodemailer = require("nodemailer");
const { decrypt } = require("./encrypt");

const sendEmail = async (smtpConfig, to, subject, html) => {
  try {
    let transporter;

    if (smtpConfig.provider === "brevo") {
      transporter = nodemailer.createTransport({
        host: "smtp-relay.brevo.com",
        port: 587,
        secure: false,
        auth: {
          user: smtpConfig.email,
          pass: smtpConfig.encryptedPassword,
        },
      });
      console.log("Using Brevo SMTP for sending email");
    } else {
      transporter = nodemailer.createTransport({
        host: smtpConfig.smtpHost,
        port: smtpConfig.smtpPort,
        secure: smtpConfig.smtpPort === 465, // Use SSL for port 465
        auth: {
          user: smtpConfig.email,
          pass: decrypt(smtpConfig.encryptedPassword),
        },
      });
      console.log("Using custom SMTP provider");
    }
    console.log("Decrypted password:", decrypt(smtpConfig.encryptedPassword));
    // const trackingPixel = `<img src="https://server.fritado.com/track/open?userId=${userId}&leadEmail=${encodeURIComponent(to)}" width="1" height="1" style="display:none;" />`;
    // const htmlWithTracking = `${html}${trackingPixel}`;

    // Send the email
    await transporter.sendMail({
      from: smtpConfig.email,
      to,
      subject,
      html,
    });
    console.log(`✅ Email sent to ${to}`);
  } catch (error) {
    console.error(`❌ Failed to send email to ${to}:`, error);
  }
};

module.exports = { sendEmail };

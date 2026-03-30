// services/emailService.js

const nodemailer = require("nodemailer");


// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


// ======================================
// Send Email Function
// ======================================
const sendEmail = async ({ to, subject, text, html }) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text,
      html,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log("📧 Email sent:", info.messageId);

    return info;
  } catch (error) {
    console.error("Email Service Error:", error.message);
    throw new Error("Email sending failed");
  }
};

module.exports = sendEmail;
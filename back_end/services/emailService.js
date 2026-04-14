const nodemailer = require('nodemailer');
const crypto = require('crypto');

// Create transporter using AWS SES SMTP
const transporter = nodemailer.createTransport({
  host: 'email-smtp.ca-central-1.amazonaws.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.AWS_SES_IAM_USER_KEY_ID,
    pass: process.env.AWS_SES_SECRET_ACCESS_SMTP_PASS
  }
});

// Generate random verification token
const generateVerificationToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Send verification email
const sendVerificationEmail = async (email, verificationToken) => {
  const frontendUrl = process.env.NODE_ENV === 'production' 
    ? process.env.PROD_FRONTEND_URL 
    : process.env.DEV_FRONTEND_URL;
    
  const verifyLink = `${frontendUrl}/verifyemailonfirsttimesignup?token=${verificationToken}`;
  
  await transporter.sendMail({
    from: process.env.AWS_SES_EMAIL,
    to: email,
    subject: 'Verify your email - All Student Records',
    html: `
      <h2>Welcome to All Student Records!</h2>
      <p>Please verify your email by clicking the link below:</p>
      <a href="${verifyLink}">${verifyLink}</a>
      <p>This link expires in 24 hours.</p>
      <p>If you didn't create this account, you can ignore this email.</p>
    `
  });
};

const sendEmail = async (mailOptions) => {
  await transporter.sendMail({
  from: process.env.AWS_SES_EMAIL,
  ...mailOptions
  });
};

module.exports = {
  generateVerificationToken,
  sendVerificationEmail,
  sendEmail
};
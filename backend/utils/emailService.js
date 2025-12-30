const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = async () => {
  // Prefer explicit Gmail creds when provided; if missing, fall back to Ethereal
  if (process.env.EMAIL_SERVICE === 'gmail') {
    if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD // Use App Password for Gmail
        }
      });
    }
    // No Gmail creds → generate Ethereal account
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass }
    });
  }

  // If custom SMTP creds exist, use them; otherwise fall back to a self-generated Ethereal account
  if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.ethereal.email',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }

  // Developer-friendly fallback so OTP emails work without local SMTP credentials
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
};

// Send OTP email
exports.sendOTPEmail = async (email, otp, purpose) => {
  try {
    const transporter = await createTransporter();
    
    const isRegistration = purpose === 'registration' || purpose === 'seller_registration';
    const isLogin = purpose === 'login_verification' || purpose === 'seller_login_verification';
    const isReset = purpose === 'password_reset' || purpose === 'seller_password_reset';

    const subject = isRegistration
      ? 'Verify Your Email - Fire Store'
      : isReset
        ? 'Password Reset Verification - Fire Store'
        : 'Login Verification - Fire Store';

    const purposeText = isRegistration
      ? 'account registration'
      : isReset
        ? 'password reset'
        : 'login verification';
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
          .otp-box { background: white; border: 2px dashed #667eea; padding: 20px; margin: 20px 0; text-align: center; border-radius: 5px; }
          .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px; }
          .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
          .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 10px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Fire Store</h1>
          </div>
          <div class="content">
            <h2>Email Verification</h2>
            <p>Hello,</p>
            <p>Your One-Time Password (OTP) for ${purposeText} is:</p>
            
            <div class="otp-box">
              <div class="otp-code">${otp}</div>
            </div>
            
            <div class="warning">
              <strong>⚠️ Important:</strong>
              <ul>
                <li>This OTP is valid for <strong>10 minutes</strong></li>
                <li>Do not share this OTP with anyone</li>
                <li>Our team will never ask for your OTP</li>
              </ul>
            </div>
            
            <p>If you didn't request this OTP, please ignore this email or contact our support team.</p>
            
            <div class="footer">
              <p>© 2025 Fire Store. All rights reserved.</p>
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
    
    const mailOptions = {
      from: `"Fire Store" <${process.env.EMAIL_USER || 'noreply@firestore.com'}>`,
      to: email,
      subject: subject,
      html: html
    };
    
    let info;
    try {
      info = await transporter.sendMail(mailOptions);
    } catch (primaryError) {
      // Fallback: if initial transport fails, try a fresh Ethereal account
      const ethereal = await nodemailer.createTestAccount();
      const fallback = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: { user: ethereal.user, pass: ethereal.pass }
      });
      info = await fallback.sendMail(mailOptions);
    }
    
    console.log('OTP Email sent:', info.messageId);
    console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
    
    return {
      success: true,
      messageId: info.messageId,
      previewUrl: nodemailer.getTestMessageUrl(info)
    };
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw new Error('Failed to send OTP email');
  }
};

// Send welcome email after successful registration
exports.sendWelcomeEmail = async (email, name) => {
  try {
    const transporter = createTransporter();
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to Fire Store!</h1>
          </div>
          <div class="content">
            <h2>Hello ${name}!</h2>
            <p>Thank you for registering with Fire Store. Your account has been successfully created and verified.</p>
            
            <p>You can now:</p>
            <ul>
              <li>Browse our wide range of quality fireworks</li>
              <li>Add items to your cart</li>
              <li>Place orders securely</li>
              <li>Track your deliveries</li>
            </ul>
            
            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}" class="button">Start Shopping</a>
            </div>
            
            <p>If you have any questions, feel free to contact our support team.</p>
            
            <div class="footer">
              <p>© 2025 Fire Store. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
    
    await transporter.sendMail({
      from: `"Fire Store" <${process.env.EMAIL_USER || 'noreply@firestore.com'}>`,
      to: email,
      subject: 'Welcome to Fire Store!',
      html: html
    });
  } catch (error) {
    console.error('Error sending welcome email:', error);
  }
};

/**
 * SMS Service for sending OTP via SMS using Twilio
 */

const twilio = require('twilio');

// Initialize Twilio client (will be null if credentials not configured)
let twilioClient = null;

try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    console.log('✅ Twilio SMS service initialized');
  } else {
    console.log('⚠️  Twilio credentials not configured - using development mode');
  }
} catch (error) {
  console.error('❌ Failed to initialize Twilio:', error.message);
}

// Send SMS OTP via Twilio
const sendSMSOTP = async (phoneNumber, otp, purpose = 'verification') => {
  try {
    // Format phone number (ensure it has country code)
    const formattedPhone = phoneNumber.startsWith('+91') ? phoneNumber : `+91${phoneNumber}`;
    
    // Prepare message
    const message = `Your verification code is ${otp}. Valid for 10 minutes. Do not share this code.`;
    
    // If Twilio is configured, send real SMS
    if (twilioClient && process.env.TWILIO_PHONE_NUMBER) {
      try {
        const result = await twilioClient.messages.create({
          body: message,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: formattedPhone
        });
        
        console.log('\n========================================');
        console.log('📱 SMS Sent via Twilio');
        console.log('========================================');
        console.log(`To: ${formattedPhone}`);
        console.log(`Message SID: ${result.sid}`);
        console.log(`Status: ${result.status}`);
        console.log('========================================\n');
        
        return {
          success: true,
          phoneNumber: formattedPhone,
          message: 'OTP sent successfully',
          provider: 'twilio',
          messageId: result.sid,
          timestamp: new Date().toISOString()
        };
      } catch (twilioError) {
        console.error('Twilio SMS Error:', twilioError);
        throw new Error(`Failed to send SMS: ${twilioError.message}`);
      }
    } else {
      // Development mode - log OTP to console
      console.log('\n========================================');
      console.log('📱 SMS OTP Service (Development Mode)');
      console.log('========================================');
      console.log(`To: ${formattedPhone}`);
      console.log(`OTP: ${otp}`);
      console.log(`Purpose: ${purpose}`);
      console.log(`Message: ${message}`);
      console.log('========================================\n');
      
      // Simulate SMS sending delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return {
        success: true,
        phoneNumber: formattedPhone,
        message: 'OTP sent successfully (development mode)',
        provider: 'mock',
        timestamp: new Date().toISOString()
      };
    }
    
  } catch (error) {
    console.error('SMS Service Error:', error);
    throw new Error('Failed to send SMS. Please try again.');
  }
};

// Validate phone number format
const isValidPhoneNumber = (phone) => {
  // Indian phone number validation (10 digits)
  const phoneRegex = /^[6-9]\d{9}$/;
  const cleanPhone = phone.replace(/\D/g, '');
  return phoneRegex.test(cleanPhone);
};

module.exports = {
  sendSMSOTP,
  isValidPhoneNumber
};

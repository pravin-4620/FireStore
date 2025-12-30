const crypto = require('crypto');

// Generate 6-digit OTP
exports.generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

// Generate random alphanumeric OTP
exports.generateAlphanumericOTP = (length = 6) => {
  return crypto.randomBytes(length)
    .toString('base64')
    .replace(/[^a-zA-Z0-9]/g, '')
    .substring(0, length)
    .toUpperCase();
};

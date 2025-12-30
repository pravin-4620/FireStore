const express = require('express');
const router = express.Router();
const { protectSeller } = require('../middleware/protectSeller');
const {
  getEarnings,
  getTransactionHistory,
  getPaymentReports,
  requestPayout,
  getPaymentMethods
} = require('../controllers/sellerPaymentsController');

// All routes are protected
router.use(protectSeller);

router.get('/earnings', getEarnings);
router.get('/transactions', getTransactionHistory);
router.get('/reports', getPaymentReports);
router.post('/request-payout', requestPayout);
router.get('/methods', getPaymentMethods);

module.exports = router;

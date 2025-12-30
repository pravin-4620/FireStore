const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const invoiceController = require('../controllers/invoiceController');

router.post('/generate/:orderId', auth, invoiceController.generateInvoice);
router.get('/:invoiceId', auth, invoiceController.getInvoice);
router.get('/:invoiceId/download', auth, invoiceController.downloadInvoicePDF);

module.exports = router;

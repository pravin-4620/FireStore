const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const Invoice = require('../models/Invoice');
const Order = require('../models/Order');
const User = require('../models/User');

// Ensure invoices directory exists
const invoicesDir = path.join(__dirname, '../invoices');
if (!fs.existsSync(invoicesDir)) {
  fs.mkdirSync(invoicesDir, { recursive: true });
}

// @desc    Generate invoice for an order
exports.generateInvoice = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId)
      .populate('user')
      .populate('items.product')
      .populate({
        path: 'items.seller',
        select: 'storeName storeDescription email phone sellerInfo'
      });

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }

    // Check authorization
    if (order.user._id.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized' 
      });
    }

    // Check if invoice already exists
    let invoice = await Invoice.findOne({ order: order._id });
    
    if (invoice) {
      return res.json({
        success: true,
        message: 'Invoice already exists',
        invoice
      });
    }

    // Prepare invoice items with seller info
    const invoiceItems = order.items.map(item => {
      const gstRate = 18; // 18% GST
      const itemTotal = item.price * item.quantity;
      const gstAmount = (itemTotal * gstRate) / 100;
      
      return {
        productName: item.name,
        quantity: item.quantity,
        unitPrice: item.price,
        gstRate,
        gstAmount,
        totalPrice: itemTotal + gstAmount,
        seller: {
          businessName: item.seller?.storeName || item.seller?.sellerInfo?.businessName || 'Unknown Seller',
          gstNumber: item.seller?.sellerInfo?.gstNumber || 'N/A',
          email: item.seller?.email || 'N/A',
          phone: item.seller?.phone || 'N/A'
        }
      };
    });

    // Calculate totals
    const subtotal = order.pricing.subtotal;
    const totalGST = order.pricing.gst;
    const cgst = totalGST / 2;
    const sgst = totalGST / 2;

    // Create invoice
    const addressLine = order.shippingAddress.addressLine1 || order.shippingAddress.street || 'N/A';
    const addressLine2 = order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : '';
    const fullAddress = `${addressLine}${addressLine2}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}`;
    
    invoice = await Invoice.create({
      order: order._id,
      user: order.user._id,
      billingDetails: {
        name: order.shippingAddress.fullName || order.user.name,
        email: order.user.email,
        phone: order.shippingAddress.phone || order.user.phone || 'N/A',
        address: fullAddress
      },
      items: invoiceItems,
      pricing: {
        subtotal,
        totalGST,
        cgst,
        sgst,
        discount: order.pricing.discount || 0,
        shippingCharges: order.pricing.shippingCharges,
        grandTotal: order.pricing.total
      }
    });

    // Generate PDF (wait for it to complete)
    try {
      const pdfPath = await generateInvoicePDF(invoice, order);
      invoice.pdfUrl = pdfPath;
      await invoice.save();
    } catch (pdfError) {
      console.error('PDF generation failed:', pdfError);
      // Delete the invoice if PDF generation fails
      await Invoice.findByIdAndDelete(invoice._id);
      throw new Error('Failed to generate PDF: ' + pdfError.message);
    }

    // Update order with invoice reference
    order.invoice = invoice._id;
    await order.save();

    res.status(201).json({
      success: true,
      message: 'Invoice generated successfully',
      invoice
    });
  } catch (error) {
    console.error('Invoice generation error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message,
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// @desc    Get invoice by ID
exports.getInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.invoiceId)
      .populate('order')
      .populate('user', 'name email');

    if (!invoice) {
      return res.status(404).json({ 
        success: false, 
        message: 'Invoice not found' 
      });
    }

    // Check authorization
    if (invoice.user._id.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized' 
      });
    }

    res.json({
      success: true,
      invoice
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Download invoice PDF
exports.downloadInvoicePDF = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.invoiceId)
      .populate('user', 'name email');

    if (!invoice) {
      return res.status(404).json({ 
        success: false, 
        message: 'Invoice not found' 
      });
    }

    // Check authorization
    if (invoice.user._id.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized' 
      });
    }

    if (!invoice.pdfUrl) {
      return res.status(404).json({
        success: false,
        message: 'PDF not generated yet. Please try again.'
      });
    }

    const pdfPath = path.join(__dirname, '..', invoice.pdfUrl);
    
    console.log('Looking for PDF at:', pdfPath);

    if (!fs.existsSync(pdfPath)) {
      return res.status(404).json({ 
        success: false, 
        message: 'PDF file not found at: ' + pdfPath
      });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Invoice-${invoice.invoiceNumber}.pdf`);
    
    const fileStream = fs.createReadStream(pdfPath);
    fileStream.pipe(res);
  } catch (error) {
    console.error('Download invoice error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Helper function to generate PDF
async function generateInvoicePDF(invoice, order) {
  return new Promise((resolve, reject) => {
    try {
      // Ensure invoices directory exists
      if (!fs.existsSync(invoicesDir)) {
        fs.mkdirSync(invoicesDir, { recursive: true });
      }

      const doc = new PDFDocument({ margin: 50 });
      const fileName = `invoice-${invoice.invoiceNumber}.pdf`;
      const filePath = path.join(invoicesDir, fileName);
      const writeStream = fs.createWriteStream(filePath);

      writeStream.on('error', (err) => {
        console.error('Write stream error:', err);
        reject(err);
      });

      doc.on('error', (err) => {
        console.error('PDF document error:', err);
        reject(err);
      });

      doc.pipe(writeStream);

      // Get primary seller info from first item (in multi-vendor, show marketplace)
      const primarySeller = invoice.items[0]?.seller || {};
      const sellerName = primarySeller.businessName || 'Fire Store Marketplace';
      const sellerGST = primarySeller.gstNumber || 'GSTIN123456789';

      // Header - Supplier and Client sections
      doc.fontSize(10).fillColor('#888888');
      doc.text('SUPPLIER', 50, 50);
      doc.text('CLIENT', 380, 50);
      
      doc.fillColor('#000000').fontSize(14).font('Helvetica-Bold');
      doc.text(sellerName.toUpperCase().substring(0, 25), 50, 68);
      doc.text(invoice.billingDetails.name.substring(0, 20), 380, 68);
      
      doc.fillColor('#888888').fontSize(8).font('Helvetica');
      doc.text('Fire Store Marketplace', 50, 88);
      doc.text(invoice.billingDetails.address.substring(0, 40), 380, 88, { width: 170 });
      
      doc.text('India', 50, 105);
      doc.text(invoice.billingDetails.email.substring(0, 30), 380, 108);
      
      doc.text('www.firestore.com', 50, 120);
      doc.text(invoice.billingDetails.phone.substring(0, 20), 380, 123);
      
      doc.text(`GST: ${sellerGST}`, 50, 135);

      // Horizontal line
      doc.moveTo(50, 150).lineTo(550, 150).stroke('#cccccc');

      // Invoice details - three columns
      doc.fontSize(8).fillColor('#999999').font('Helvetica');
      doc.text('INVOICE', 50, 165);
      doc.text('DUE DATE', 250, 165);
      doc.text('AMOUNT DUE', 430, 165);
      
      doc.fontSize(18).fillColor('#000000').font('Helvetica-Bold');
      doc.text(invoice.invoiceNumber, 50, 180);
      
      const dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      const dueDateStr = dueDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).toUpperCase();
      doc.text(dueDateStr, 250, 180);
      doc.text(`₹${invoice.pricing.grandTotal.toFixed(2)}`, 430, 180);

      // Invoice metadata
      doc.fontSize(8).fillColor('#666666').font('Helvetica');
      doc.text(`Payment: ${order.paymentInfo.method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}`, 50, 215);
      doc.text(`Issue Date: ${new Date(invoice.issuedDate).toLocaleDateString('en-IN')}`, 250, 215);
      doc.text(`Status: ${order.paymentInfo.status.toUpperCase()}`, 430, 215);
      
      doc.text(`Order: ${order.orderId}`, 50, 230);
      doc.text(`Delivery: ${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN')}`, 250, 230);
      
      // Items table header
      const tableTop = 250;
      doc.fontSize(9).fillColor('#FFFFFF').font('Helvetica-Bold');
      doc.rect(50, tableTop, 500, 20).fill('#E74C3C');
      
      doc.text('ITEM', 60, tableTop + 5);
      doc.text('DESCRIPTION', 110, tableTop + 5);
      doc.text('QTY', 310, tableTop + 5);
      doc.text('UNIT PRICE', 350, tableTop + 5);
      doc.text('TAX', 440, tableTop + 5);
      doc.text('TOTAL', 490, tableTop + 5, { align: 'right' });

      // Table Items
      doc.fillColor('#000000').font('Helvetica').fontSize(9);
      let yPosition = tableTop + 30;

      invoice.items.forEach((item, index) => {
        if (yPosition > 650) {
          doc.addPage();
          yPosition = 50;
        }

        const itemNumber = index + 1;
        doc.text(itemNumber.toString(), 60, yPosition);
        doc.text(item.productName.substring(0, 28), 110, yPosition, { width: 190 });
        doc.text(item.quantity.toString(), 310, yPosition, { align: 'center' });
        doc.text(`₹${item.unitPrice.toFixed(2)}`, 350, yPosition);
        doc.text(`₹${item.gstAmount.toFixed(2)}`, 440, yPosition);
        doc.text(`₹${item.totalPrice.toFixed(2)}`, 490, yPosition, { align: 'right' });
        
        yPosition += 25;
      });

      // Line before totals
      yPosition += 10;
      doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke('#E74C3C');
      yPosition += 15;

      // Totals section
      doc.fillColor('#999999').fontSize(9).font('Helvetica');
      doc.text('TOTAL EXCL. TAX', 350, yPosition);
      doc.fillColor('#000000').font('Helvetica-Bold');
      doc.text(`₹${invoice.pricing.subtotal.toFixed(2)}`, 490, yPosition, { align: 'right' });
      
      yPosition += 20;
      doc.fillColor('#999999').font('Helvetica');
      doc.text('TAX (GST) 18%', 350, yPosition);
      doc.fillColor('#000000').font('Helvetica-Bold');
      const totalGST = invoice.pricing.cgst + invoice.pricing.sgst;
      doc.text(`₹${totalGST.toFixed(2)}`, 490, yPosition, { align: 'right' });
      
      yPosition += 20;
      doc.fillColor('#999999').font('Helvetica');
      doc.text('TOTAL INCL. TAX', 350, yPosition);
      doc.fillColor('#000000').font('Helvetica-Bold');
      doc.text(`₹${invoice.pricing.grandTotal.toFixed(2)}`, 490, yPosition, { align: 'right' });
      
      yPosition += 25;
      doc.moveTo(350, yPosition).lineTo(550, yPosition).stroke('#E74C3C');
      yPosition += 15;
      
      doc.fillColor('#E74C3C').fontSize(12).font('Helvetica-Bold');
      doc.text('AMOUNT DUE', 350, yPosition);
      doc.text(`₹${invoice.pricing.grandTotal.toFixed(2)}`, 490, yPosition, { align: 'right' });

      // Footer
      yPosition += 60;
      doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke('#cccccc');
      yPosition += 20;
      
      doc.fillColor('#666666').fontSize(9).font('Helvetica');
      doc.text('THANK YOU FOR SHOPPING WITH US!', 50, yPosition);
      
      yPosition += 30;
      doc.fillColor('#999999').fontSize(8);
      doc.text(`Business: ${sellerName}`, 50, yPosition);
      doc.text('Email: support@firestore.com', 250, yPosition);
      doc.text('Web: www.firestore.com', 420, yPosition);
      
      yPosition += 15;
      doc.text(`GST: ${sellerGST}`, 50, yPosition);
      doc.text('Phone: +91 1234567890', 250, yPosition);

      doc.end();

      // Wait for write stream to finish
      writeStream.on('finish', () => {
        console.log('PDF generated successfully at:', filePath);
        resolve(`invoices/${fileName}`);
      });

    } catch (error) {
      console.error('PDF generation exception:', error);
      reject(error);
    }
  });
}

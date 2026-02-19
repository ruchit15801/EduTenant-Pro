const express = require('express');
const { body, validationResult } = require('express-validator');
const Fee = require('../models/Fee');
const Student = require('../models/Student');
const { authenticate, authorize } = require('../middleware/auth');
const { getTenantFromHeader } = require('../middleware/tenant');

const router = express.Router();

router.use(getTenantFromHeader);
router.use(authenticate);

router.post('/', [
  authorize('school_admin'),
  body('studentId').notEmpty(),
  body('feeType').isIn(['monthly', 'annual', 'transport', 'other']),
  body('amount').isNumeric().notEmpty(),
  body('dueDate').isISO8601(),
  body('academicYear').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const feeData = {
      ...req.body,
      tenantId: req.tenantId
    };
    
    const fee = new Fee(feeData);
    await fee.save();
    
    res.status(201).json({
      message: 'Fee generated successfully',
      fee
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate fee', details: error.message });
  }
});

router.post('/generate-bulk', [
  authorize('school_admin'),
  body('class').trim().notEmpty(),
  body('section').trim().optional(),
  body('feeType').isIn(['monthly', 'annual', 'transport', 'other']),
  body('amount').isNumeric().notEmpty(),
  body('dueDate').isISO8601(),
  body('month').trim().optional(),
  body('academicYear').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { class: className, section, feeType, amount, dueDate, month, academicYear } = req.body;
    
    const query = { tenantId: req.tenantId, class: className, isActive: true };
    if (section) query.section = section;
    
    const students = await Student.find(query);
    
    const fees = students.map(student => ({
      tenantId: req.tenantId,
      studentId: student._id,
      feeType,
      amount,
      dueDate: new Date(dueDate),
      month,
      academicYear,
      status: 'pending'
    }));
    
    await Fee.insertMany(fees);
    
    res.json({
      message: 'Bulk fees generated successfully',
      count: fees.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate bulk fees', details: error.message });
  }
});

router.get('/pending', async (req, res) => {
  try {
    const { studentId, class: className, page = 1, limit = 50 } = req.query;
    const query = { tenantId: req.tenantId, status: { $in: ['pending', 'overdue', 'partial'] } };
    
    if (studentId) {
      query.studentId = studentId;
    }
    if (className) {
      const students = await Student.find({ tenantId: req.tenantId, class: className }).select('_id');
      query.studentId = { $in: students.map(s => s._id) };
    }
    
    const now = new Date();
    const fees = await Fee.find(query)
      .populate('studentId', 'name rollNumber class section parentContact')
      .sort({ dueDate: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const updatedFees = fees.map(fee => {
      if (fee.dueDate < now && fee.status === 'pending') {
        fee.status = 'overdue';
        fee.save();
      }
      return fee;
    });
    
    const total = await Fee.countDocuments(query);
    
    res.json({
      fees: updatedFees,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pending fees', details: error.message });
  }
});

router.get('/student/:studentId', async (req, res) => {
  try {
    const { status, academicYear } = req.query;
    const query = {
      tenantId: req.tenantId,
      studentId: req.params.studentId
    };
    
    if (status) {
      query.status = status;
    }
    if (academicYear) {
      query.academicYear = academicYear;
    }
    
    const fees = await Fee.find(query).sort({ dueDate: -1 });
    
    const summary = await Fee.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          totalAmount: { $sum: '$amount' },
          paidAmount: { $sum: '$paidAmount' },
          count: { $sum: 1 }
        }
      }
    ]);
    
    res.json({
      fees,
      summary
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch student fees', details: error.message });
  }
});

router.put('/:id/pay', [
  body('paidAmount').isNumeric().notEmpty(),
  body('paymentMethod').isIn(['cash', 'online', 'cheque', 'bank_transfer']).optional(),
  body('transactionId').trim().optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { paidAmount, paymentMethod, transactionId } = req.body;
    
    const fee = await Fee.findOne({
      _id: req.params.id,
      tenantId: req.tenantId
    });
    
    if (!fee) {
      return res.status(404).json({ error: 'Fee not found' });
    }
    
    const newPaidAmount = fee.paidAmount + parseFloat(paidAmount);
    
    if (newPaidAmount >= fee.amount) {
      fee.status = 'paid';
      fee.paidAmount = fee.amount;
    } else if (newPaidAmount > 0) {
      fee.status = 'partial';
      fee.paidAmount = newPaidAmount;
    }
    
    fee.paidDate = new Date();
    if (paymentMethod) fee.paymentMethod = paymentMethod;
    if (transactionId) fee.transactionId = transactionId;
    
    await fee.save();
    
    res.json({
      message: 'Payment recorded successfully',
      fee
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to record payment', details: error.message });
  }
});

router.get('/collection-stats', [
  authorize('school_admin')
], async (req, res) => {
  try {
    const { startDate, endDate, month, academicYear } = req.query;
    let matchQuery = { tenantId: req.tenantId };
    
    if (month) {
      const [year, monthNum] = month.split('-');
      const start = new Date(year, monthNum - 1, 1);
      const end = new Date(year, monthNum, 0, 23, 59, 59);
      matchQuery.createdAt = { $gte: start, $lte: end };
    } else if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (academicYear) {
      matchQuery.academicYear = academicYear;
    }
    
    const stats = await Fee.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$status',
          totalAmount: { $sum: '$amount' },
          paidAmount: { $sum: '$paidAmount' },
          count: { $sum: 1 }
        }
      }
    ]);
    
    const monthlyCollection = await Fee.aggregate([
      {
        $match: {
          ...matchQuery,
          status: 'paid'
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$paidDate' },
            month: { $month: '$paidDate' }
          },
          totalCollection: { $sum: '$paidAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    
    res.json({
      statusBreakdown: stats,
      monthlyCollection
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch collection stats', details: error.message });
  }
});

module.exports = router;

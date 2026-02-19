const express = require('express');
const { body, validationResult } = require('express-validator');
const Student = require('../models/Student');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');
const { getTenantFromHeader } = require('../middleware/tenant');

const router = express.Router();

router.use(getTenantFromHeader);
router.use(authenticate);

router.post('/', [
  authorize('school_admin', 'teacher'),
  body('name').trim().notEmpty(),
  body('rollNumber').trim().notEmpty(),
  body('class').trim().notEmpty(),
  body('section').trim().notEmpty(),
  body('dateOfBirth').isISO8601(),
  body('gender').isIn(['male', 'female', 'other']),
  body('parentName').trim().notEmpty(),
  body('parentContact').notEmpty(),
  body('feeStructure.monthlyFee').isNumeric().optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const studentData = {
      ...req.body,
      tenantId: req.tenantId
    };
    
    const student = new Student(studentData);
    await student.save();
    
    res.status(201).json({
      message: 'Student created successfully',
      student
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Roll number already exists' });
    }
    res.status(500).json({ error: 'Failed to create student', details: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { class: className, section, page = 1, limit = 50 } = req.query;
    const query = { tenantId: req.tenantId, isActive: true };
    
    if (className) query.class = className;
    if (section) query.section = section;
    
    const students = await Student.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await Student.countDocuments(query);
    
    res.json({
      students,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch students', details: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findOne({
      _id: req.params.id,
      tenantId: req.tenantId
    });
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    res.json({ student });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch student', details: error.message });
  }
});

router.put('/:id', [
  authorize('school_admin', 'teacher'),
  body('name').trim().notEmpty().optional(),
  body('class').trim().notEmpty().optional(),
  body('section').trim().notEmpty().optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const student = await Student.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    res.json({
      message: 'Student updated successfully',
      student
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update student', details: error.message });
  }
});

router.delete('/:id', authorize('school_admin'), async (req, res) => {
  try {
    const student = await Student.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      { $set: { isActive: false } },
      { new: true }
    );
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    res.json({ message: 'Student deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete student', details: error.message });
  }
});

module.exports = router;

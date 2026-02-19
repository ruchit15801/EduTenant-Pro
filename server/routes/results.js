const express = require('express');
const { body, validationResult } = require('express-validator');
const Result = require('../models/Result');
const Student = require('../models/Student');
const PDFDocument = require('pdfkit');
const { authenticate, authorize } = require('../middleware/auth');
const { getTenantFromHeader } = require('../middleware/tenant');

const router = express.Router();

router.use(getTenantFromHeader);
router.use(authenticate);

router.post('/', [
  authorize('school_admin', 'teacher'),
  body('studentId').notEmpty(),
  body('class').trim().notEmpty(),
  body('section').trim().notEmpty(),
  body('academicYear').notEmpty(),
  body('term').isIn(['first_term', 'second_term', 'final']),
  body('subjects').isArray().notEmpty(),
  body('subjects.*.subjectName').trim().notEmpty(),
  body('subjects.*.marksObtained').isNumeric(),
  body('subjects.*.totalMarks').isNumeric()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const resultData = {
      ...req.body,
      tenantId: req.tenantId
    };
    
    const existingResult = await Result.findOne({
      tenantId: req.tenantId,
      studentId: req.body.studentId,
      academicYear: req.body.academicYear,
      term: req.body.term
    });
    
    if (existingResult) {
      return res.status(400).json({ error: 'Result already exists for this term' });
    }
    
    const result = new Result(resultData);
    await result.save();
    
    const students = await Result.find({
      tenantId: req.tenantId,
      class: req.body.class,
      section: req.body.section,
      academicYear: req.body.academicYear,
      term: req.body.term
    }).sort({ percentage: -1 });
    
    students.forEach((r, index) => {
      r.rank = index + 1;
      r.save();
    });
    
    res.status(201).json({
      message: 'Result created successfully',
      result
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create result', details: error.message });
  }
});

router.get('/all', async (req, res) => {
  try {
    const { academicYear, term, class: className, section } = req.query;
    const query = { tenantId: req.tenantId };
    
    if (academicYear) query.academicYear = academicYear;
    if (term) query.term = term;
    if (className) query.class = className;
    if (section) query.section = section;
    
    const results = await Result.find(query)
      .populate('studentId', 'name rollNumber class section')
      .sort({ academicYear: -1, percentage: -1 });
    
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch results', details: error.message });
  }
});

router.get('/student/:studentId', async (req, res) => {
  try {
    const { academicYear, term } = req.query;
    const query = {
      tenantId: req.tenantId,
      studentId: req.params.studentId
    };
    
    if (academicYear) query.academicYear = academicYear;
    if (term) query.term = term;
    
    const results = await Result.find(query)
      .populate('studentId', 'name rollNumber class section')
      .sort({ academicYear: -1, term: 1 });
    
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch results', details: error.message });
  }
});

router.get('/class/:class/:section', [
  authorize('school_admin', 'teacher')
], async (req, res) => {
  try {
    const { academicYear, term } = req.query;
    const query = {
      tenantId: req.tenantId,
      class: req.params.class,
      section: req.params.section
    };
    
    if (academicYear) query.academicYear = academicYear;
    if (term) query.term = term;
    
    const results = await Result.find(query)
      .populate('studentId', 'name rollNumber')
      .sort({ percentage: -1 });
    
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch class results', details: error.message });
  }
});

router.get('/:resultId/pdf', async (req, res) => {
  try {
    const result = await Result.findById(req.params.resultId)
      .populate('studentId');
    
    if (!result || result.tenantId !== req.tenantId) {
      return res.status(404).json({ error: 'Result not found' });
    }
    
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=report-card-${result.studentId.rollNumber}.pdf`);
    
    doc.pipe(res);
    
    doc.fontSize(20).text('REPORT CARD', { align: 'center' });
    doc.moveDown();
    
    doc.fontSize(14).text(`Student Name: ${result.studentId.name}`);
    doc.text(`Roll Number: ${result.studentId.rollNumber}`);
    doc.text(`Class: ${result.class} - ${result.section}`);
    doc.text(`Academic Year: ${result.academicYear}`);
    doc.text(`Term: ${result.term.replace('_', ' ').toUpperCase()}`);
    doc.moveDown();
    
    doc.fontSize(16).text('SUBJECT WISE MARKS', { underline: true });
    doc.moveDown(0.5);
    
    const tableTop = doc.y;
    const tableLeft = 50;
    const colWidth = 150;
    
    doc.fontSize(12);
    doc.text('Subject', tableLeft, tableTop);
    doc.text('Marks', tableLeft + colWidth, tableTop);
    doc.text('Total', tableLeft + colWidth * 2, tableTop);
    doc.text('Grade', tableLeft + colWidth * 3, tableTop);
    
    let yPos = tableTop + 20;
    result.subjects.forEach(subject => {
      doc.text(subject.subjectName, tableLeft, yPos);
      doc.text(subject.marksObtained.toString(), tableLeft + colWidth, yPos);
      doc.text(subject.totalMarks.toString(), tableLeft + colWidth * 2, yPos);
      doc.text(subject.grade, tableLeft + colWidth * 3, yPos);
      yPos += 20;
    });
    
    doc.moveDown();
    doc.fontSize(14);
    doc.text(`Total Marks: ${result.totalMarks}`);
    doc.text(`Percentage: ${result.percentage.toFixed(2)}%`);
    doc.text(`Overall Grade: ${result.overallGrade}`);
    if (result.rank) {
      doc.text(`Rank: ${result.rank}`);
    }
    
    doc.end();
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate PDF', details: error.message });
  }
});

module.exports = router;

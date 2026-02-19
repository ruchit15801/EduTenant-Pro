const express = require('express');
const { body, validationResult } = require('express-validator');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const { authenticate, authorize } = require('../middleware/auth');
const { getTenantFromHeader } = require('../middleware/tenant');

const router = express.Router();

router.use(getTenantFromHeader);
router.use(authenticate);

router.post('/mark', [
  authorize('teacher', 'school_admin'),
  body('studentId').notEmpty(),
  body('date').isISO8601().optional(),
  body('status').isIn(['present', 'absent', 'late', 'excused']),
  body('class').trim().notEmpty(),
  body('section').trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { studentId, date, status, class: className, section, remarks } = req.body;
    
    const student = await Student.findOne({ _id: studentId, tenantId: req.tenantId });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    const attendanceDate = date ? new Date(date) : new Date();
    attendanceDate.setHours(0, 0, 0, 0);
    
    const existingAttendance = await Attendance.findOne({
      tenantId: req.tenantId,
      studentId,
      date: attendanceDate
    });
    
    if (existingAttendance) {
      existingAttendance.status = status;
      existingAttendance.remarks = remarks;
      existingAttendance.markedBy = req.user._id;
      await existingAttendance.save();
      
      return res.json({
        message: 'Attendance updated successfully',
        attendance: existingAttendance
      });
    }
    
    const attendance = new Attendance({
      tenantId: req.tenantId,
      studentId,
      class: className,
      section,
      date: attendanceDate,
      status,
      markedBy: req.user._id,
      remarks
    });
    
    await attendance.save();
    
    res.status(201).json({
      message: 'Attendance marked successfully',
      attendance
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Attendance already marked for this date' });
    }
    res.status(500).json({ error: 'Failed to mark attendance', details: error.message });
  }
});

router.post('/mark-bulk', [
  authorize('teacher', 'school_admin'),
  body('attendances').isArray().notEmpty(),
  body('attendances.*.studentId').notEmpty(),
  body('attendances.*.status').isIn(['present', 'absent', 'late', 'excused']),
  body('class').trim().notEmpty(),
  body('section').trim().notEmpty(),
  body('date').isISO8601().optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { attendances, class: className, section, date } = req.body;
    const attendanceDate = date ? new Date(date) : new Date();
    attendanceDate.setHours(0, 0, 0, 0);
    
    const bulkOps = attendances.map(att => ({
      updateOne: {
        filter: {
          tenantId: req.tenantId,
          studentId: att.studentId,
          date: attendanceDate
        },
        update: {
          $set: {
            tenantId: req.tenantId,
            studentId: att.studentId,
            class: className,
            section,
            date: attendanceDate,
            status: att.status,
            markedBy: req.user._id,
            remarks: att.remarks || ''
          }
        },
        upsert: true
      }
    }));
    
    await Attendance.bulkWrite(bulkOps);
    
    res.json({
      message: 'Bulk attendance marked successfully',
      count: attendances.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark bulk attendance', details: error.message });
  }
});

router.get('/report', async (req, res) => {
  try {
    const { studentId, class: className, section, startDate, endDate, month } = req.query;
    
    let matchQuery = { tenantId: req.tenantId };
    
    if (studentId) {
      matchQuery.studentId = studentId;
    }
    if (className) {
      matchQuery.class = className;
    }
    if (section) {
      matchQuery.section = section;
    }
    
    if (month) {
      const [year, monthNum] = month.split('-');
      const start = new Date(year, monthNum - 1, 1);
      const end = new Date(year, monthNum, 0, 23, 59, 59);
      matchQuery.date = { $gte: start, $lte: end };
    } else if (startDate && endDate) {
      matchQuery.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    const attendanceStats = await Attendance.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$studentId',
          totalDays: { $sum: 1 },
          presentDays: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] }
          },
          absentDays: {
            $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] }
          },
          lateDays: {
            $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] }
          }
        }
      },
      {
        $addFields: {
          attendancePercentage: {
            $multiply: [
              {
                $divide: [
                  { $add: ['$presentDays', '$lateDays'] },
                  '$totalDays'
                ]
              },
              100
            ]
          }
        }
      },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: '_id',
          as: 'student'
        }
      },
      { $unwind: '$student' },
      {
        $project: {
          studentId: '$_id',
          studentName: '$student.name',
          rollNumber: '$student.rollNumber',
          class: '$student.class',
          section: '$student.section',
          totalDays: 1,
          presentDays: 1,
          absentDays: 1,
          lateDays: 1,
          attendancePercentage: { $round: ['$attendancePercentage', 2] }
        }
      },
      { $sort: { attendancePercentage: -1 } }
    ]);
    
    res.json({
      report: attendanceStats,
      summary: {
        totalStudents: attendanceStats.length,
        averageAttendance: attendanceStats.length > 0
          ? attendanceStats.reduce((sum, s) => sum + s.attendancePercentage, 0) / attendanceStats.length
          : 0
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate attendance report', details: error.message });
  }
});

router.get('/class-performance', [
  authorize('school_admin', 'teacher')
], async (req, res) => {
  try {
    const { month, academicYear } = req.query;
    
    let matchQuery = { tenantId: req.tenantId };
    
    if (month) {
      const [year, monthNum] = month.split('-');
      const start = new Date(year, monthNum - 1, 1);
      const end = new Date(year, monthNum, 0, 23, 59, 59);
      matchQuery.date = { $gte: start, $lte: end };
    }
    
    const classPerformance = await Attendance.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            class: '$class',
            section: '$section'
          },
          totalDays: { $sum: 1 },
          presentDays: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] }
          },
          lateDays: {
            $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] }
          },
          studentCount: { $addToSet: '$studentId' }
        }
      },
      {
        $addFields: {
          attendancePercentage: {
            $multiply: [
              {
                $divide: [
                  { $add: ['$presentDays', '$lateDays'] },
                  '$totalDays'
                ]
              },
              100
            ]
          },
          uniqueStudents: { $size: '$studentCount' }
        }
      },
      {
        $project: {
          class: '$_id.class',
          section: '$_id.section',
          attendancePercentage: { $round: ['$attendancePercentage', 2] },
          uniqueStudents: 1
        }
      },
      { $sort: { attendancePercentage: -1 } }
    ]);
    
    res.json({ classPerformance });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate class performance', details: error.message });
  }
});

router.get('/student/:studentId', async (req, res) => {
  try {
    const { startDate, endDate, month } = req.query;
    let matchQuery = {
      tenantId: req.tenantId,
      studentId: req.params.studentId
    };
    
    if (month) {
      const [year, monthNum] = month.split('-');
      const start = new Date(year, monthNum - 1, 1);
      const end = new Date(year, monthNum, 0, 23, 59, 59);
      matchQuery.date = { $gte: start, $lte: end };
    } else if (startDate && endDate) {
      matchQuery.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    const attendances = await Attendance.find(matchQuery)
      .populate('markedBy', 'name')
      .sort({ date: -1 });
    
    const stats = await Attendance.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalDays: { $sum: 1 },
          presentDays: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] }
          },
          absentDays: {
            $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] }
          },
          lateDays: {
            $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] }
          }
        }
      },
      {
        $addFields: {
          attendancePercentage: {
            $multiply: [
              {
                $divide: [
                  { $add: ['$presentDays', '$lateDays'] },
                  '$totalDays'
                ]
              },
              100
            ]
          }
        }
      }
    ]);
    
    res.json({
      attendances,
      statistics: stats[0] || {
        totalDays: 0,
        presentDays: 0,
        absentDays: 0,
        lateDays: 0,
        attendancePercentage: 0
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch student attendance', details: error.message });
  }
});

module.exports = router;

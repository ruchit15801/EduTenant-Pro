const express = require('express');
const Student = require('../models/Student');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Fee = require('../models/Fee');
const { authenticate, authorize } = require('../middleware/auth');
const { getTenantFromHeader } = require('../middleware/tenant');

const router = express.Router();

router.use(getTenantFromHeader);
router.use(authenticate);

router.get('/stats', [
  authorize('school_admin')
], async (req, res) => {
  try {
    const { month, academicYear } = req.query;
    
    const totalStudents = await Student.countDocuments({
      tenantId: req.tenantId,
      isActive: true
    });
    
    const totalTeachers = await User.countDocuments({
      tenantId: req.tenantId,
      role: 'teacher',
      isActive: true
    });
    
    let feeMatchQuery = { tenantId: req.tenantId };
    if (month) {
      const [year, monthNum] = month.split('-');
      const start = new Date(year, monthNum - 1, 1);
      const end = new Date(year, monthNum, 0, 23, 59, 59);
      feeMatchQuery.paidDate = { $gte: start, $lte: end };
    }
    if (academicYear) {
      feeMatchQuery.academicYear = academicYear;
    }
    
    const feeStats = await Fee.aggregate([
      { $match: feeMatchQuery },
      {
        $group: {
          _id: null,
          totalCollection: { $sum: '$paidAmount' },
          pendingAmount: {
            $sum: {
              $cond: [
                { $in: ['$status', ['pending', 'overdue']] },
                { $subtract: ['$amount', '$paidAmount'] },
                0
              ]
            }
          },
          paidCount: {
            $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] }
          },
          pendingCount: {
            $sum: { $cond: [{ $in: ['$status', ['pending', 'overdue']] }, 1, 0] }
          }
        }
      }
    ]);
    
    let attendanceMatchQuery = { tenantId: req.tenantId };
    if (month) {
      const [year, monthNum] = month.split('-');
      const start = new Date(year, monthNum - 1, 1);
      const end = new Date(year, monthNum, 0, 23, 59, 59);
      attendanceMatchQuery.date = { $gte: start, $lte: end };
    }
    
    const attendanceStats = await Attendance.aggregate([
      { $match: attendanceMatchQuery },
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          presentCount: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] }
          },
          lateCount: {
            $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] }
          }
        }
      },
      {
        $addFields: {
          attendancePercentage: {
            $cond: [
              { $gt: ['$totalRecords', 0] },
              {
                $multiply: [
                  {
                    $divide: [
                      { $add: ['$presentCount', '$lateCount'] },
                      '$totalRecords'
                    ]
                  },
                  100
                ]
              },
              0
            ]
          }
        }
      }
    ]);
    
    const monthlyFeeCollection = await Fee.aggregate([
      {
        $match: {
          tenantId: req.tenantId,
          status: 'paid',
          paidDate: { $exists: true }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$paidDate' },
            month: { $month: '$paidDate' }
          },
          collection: { $sum: '$paidAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);
    
    res.json({
      totalStudents,
      totalTeachers,
      feeCollection: feeStats[0] || {
        totalCollection: 0,
        pendingAmount: 0,
        paidCount: 0,
        pendingCount: 0
      },
      attendancePercentage: attendanceStats[0]?.attendancePercentage || 0,
      monthlyFeeCollection
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats', details: error.message });
  }
});

module.exports = router;

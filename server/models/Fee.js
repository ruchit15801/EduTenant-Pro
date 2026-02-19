const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  tenantId: {
    type: String,
    required: true,
    index: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  feeType: {
    type: String,
    enum: ['monthly', 'annual', 'transport', 'other'],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'overdue', 'partial'],
    default: 'pending'
  },
  paidAmount: {
    type: Number,
    default: 0
  },
  paidDate: {
    type: Date
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'online', 'cheque', 'bank_transfer']
  },
  transactionId: {
    type: String
  },
  month: {
    type: String
  },
  academicYear: {
    type: String,
    required: true
  },
  remarks: {
    type: String
  }
}, {
  timestamps: true
});

feeSchema.index({ tenantId: 1, studentId: 1, feeType: 1, month: 1, academicYear: 1 });
feeSchema.index({ tenantId: 1, status: 1 });
feeSchema.index({ tenantId: 1, dueDate: 1 });

module.exports = mongoose.model('Fee', feeSchema);

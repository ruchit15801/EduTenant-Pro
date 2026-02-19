const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  tenantId: {
    type: String,
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true
  },
  rollNumber: {
    type: String,
    required: true
  },
  class: {
    type: String,
    required: true
  },
  section: {
    type: String,
    required: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  parentName: {
    type: String,
    required: true
  },
  parentContact: {
    type: String,
    required: true
  },
  parentEmail: {
    type: String,
    lowercase: true
  },
  address: {
    type: String
  },
  admissionDate: {
    type: Date,
    default: Date.now
  },
  feeStructure: {
    monthlyFee: {
      type: Number,
      required: true,
      default: 0
    },
    annualFee: {
      type: Number,
      default: 0
    },
    transportFee: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

studentSchema.index({ tenantId: 1, rollNumber: 1 }, { unique: true });

module.exports = mongoose.model('Student', studentSchema);

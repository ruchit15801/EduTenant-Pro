const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  tenantId: {
    type: String,
    required: true,
    index: true
  },
  className: {
    type: String,
    required: true
  },
  section: {
    type: String,
    required: true
  },
  classTeacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  academicYear: {
    type: String,
    required: true
  },
  capacity: {
    type: Number,
    default: 40
  }
}, {
  timestamps: true
});

classSchema.index({ tenantId: 1, className: 1, section: 1 }, { unique: true });

module.exports = mongoose.model('Class', classSchema);

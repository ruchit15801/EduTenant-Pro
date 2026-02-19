const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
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
  class: {
    type: String,
    required: true
  },
  section: {
    type: String,
    required: true
  },
  academicYear: {
    type: String,
    required: true
  },
  term: {
    type: String,
    enum: ['first_term', 'second_term', 'final'],
    required: true
  },
  subjects: [{
    subjectName: {
      type: String,
      required: true
    },
    marksObtained: {
      type: Number,
      required: true
    },
    totalMarks: {
      type: Number,
      required: true,
      default: 100
    },
    grade: {
      type: String
    }
  }],
  totalMarks: {
    type: Number,
    default: 0
  },
  percentage: {
    type: Number,
    default: 0
  },
  overallGrade: {
    type: String
  },
  rank: {
    type: Number
  },
  generatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

resultSchema.index({ tenantId: 1, studentId: 1, academicYear: 1, term: 1 }, { unique: true });

resultSchema.pre('save', function(next) {
  if (this.subjects && this.subjects.length > 0) {
    this.totalMarks = this.subjects.reduce((sum, sub) => sum + sub.marksObtained, 0);
    const totalPossibleMarks = this.subjects.reduce((sum, sub) => sum + sub.totalMarks, 0);
    this.percentage = totalPossibleMarks > 0 ? (this.totalMarks / totalPossibleMarks) * 100 : 0;
    
    if (this.percentage >= 90) this.overallGrade = 'A+';
    else if (this.percentage >= 80) this.overallGrade = 'A';
    else if (this.percentage >= 70) this.overallGrade = 'B+';
    else if (this.percentage >= 60) this.overallGrade = 'B';
    else if (this.percentage >= 50) this.overallGrade = 'C+';
    else if (this.percentage >= 40) this.overallGrade = 'C';
    else this.overallGrade = 'F';
    
    this.subjects.forEach(sub => {
      const subPercentage = (sub.marksObtained / sub.totalMarks) * 100;
      if (subPercentage >= 90) sub.grade = 'A+';
      else if (subPercentage >= 80) sub.grade = 'A';
      else if (subPercentage >= 70) sub.grade = 'B+';
      else if (subPercentage >= 60) sub.grade = 'B';
      else if (subPercentage >= 50) sub.grade = 'C+';
      else if (subPercentage >= 40) sub.grade = 'C';
      else sub.grade = 'F';
    });
  }
  next();
});

module.exports = mongoose.model('Result', resultSchema);

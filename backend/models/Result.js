const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  exam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true
  },
  answers: [{
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true
    },
    answer: {
      type: mongoose.Schema.Types.Mixed, // Can be string, array, or number
      required: true
    },
    isCorrect: {
      type: Boolean,
      default: false
    },
    pointsEarned: {
      type: Number,
      default: 0,
      min: [0, 'Points earned cannot be negative']
    },
    timeTaken: {
      type: Number, // in seconds
      default: 0,
      min: [0, 'Time taken cannot be negative']
    }
  }],
  score: {
    type: Number,
    required: true,
    min: [0, 'Score cannot be negative'],
    max: [100, 'Score cannot exceed 100']
  },
  totalMarks: {
    type: Number,
    required: true,
    min: [0, 'Total marks cannot be negative']
  },
  marksObtained: {
    type: Number,
    required: true,
    min: [0, 'Marks obtained cannot be negative']
  },
  percentage: {
    type: Number,
    required: true,
    min: [0, 'Percentage cannot be negative'],
    max: [100, 'Percentage cannot exceed 100']
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'],
    required: true
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'submitted', 'evaluated'],
    default: 'in-progress'
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date
  },
  timeTaken: {
    type: Number, // in minutes
    min: [0, 'Time taken cannot be negative']
  },
  attemptNumber: {
    type: Number,
    required: true,
    min: [1, 'Attempt number must be at least 1']
  },
  feedback: {
    type: String,
    maxlength: [2000, 'Feedback cannot exceed 2000 characters']
  },
  evaluatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  evaluatedAt: {
    type: Date
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
resultSchema.index({ student: 1, exam: 1 });
resultSchema.index({ exam: 1, score: -1 });
resultSchema.index({ student: 1, createdAt: -1 });
resultSchema.index({ status: 1 });

// Compound index for unique attempts per student per exam
resultSchema.index({ student: 1, exam: 1, attemptNumber: 1 }, { unique: true });

// Virtual for pass/fail status
resultSchema.virtual('isPassed').get(function() {
  if (!this.exam || !this.exam.passingMarks) return null;
  return this.marksObtained >= this.exam.passingMarks;
});

// Calculate grade based on percentage
resultSchema.methods.calculateGrade = function() {
  const percentage = this.percentage;
  
  if (percentage >= 95) return 'A+';
  if (percentage >= 90) return 'A';
  if (percentage >= 85) return 'B+';
  if (percentage >= 80) return 'B';
  if (percentage >= 75) return 'C+';
  if (percentage >= 70) return 'C';
  if (percentage >= 60) return 'D';
  return 'F';
};

// Calculate statistics
resultSchema.statics.getExamStats = async function(examId) {
  const stats = await this.aggregate([
    { $match: { exam: mongoose.Types.ObjectId(examId), status: 'completed' } },
    {
      $group: {
        _id: null,
        totalStudents: { $sum: 1 },
        averageScore: { $avg: '$percentage' },
        highestScore: { $max: '$percentage' },
        lowestScore: { $min: '$percentage' },
        passedStudents: {
          $sum: {
            $cond: [{ $gte: ['$percentage', 70] }, 1, 0] // Assuming 70% is passing
          }
        }
      }
    }
  ]);
  
  return stats[0] || {
    totalStudents: 0,
    averageScore: 0,
    highestScore: 0,
    lowestScore: 0,
    passedStudents: 0
  };
};

// Pre-save middleware to calculate derived fields
resultSchema.pre('save', function(next) {
  if (this.totalMarks && this.marksObtained !== undefined) {
    this.percentage = Math.round((this.marksObtained / this.totalMarks) * 100 * 100) / 100;
    this.score = this.percentage;
    this.grade = this.calculateGrade();
  }
  
  if (this.startTime && this.endTime) {
    this.timeTaken = Math.round((this.endTime - this.startTime) / (1000 * 60)); // in minutes
  }
  
  next();
});

module.exports = mongoose.model('Result', resultSchema);

const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
    maxlength: [1000, 'Question cannot exceed 1000 characters']
  },
  type: {
    type: String,
    enum: ['multiple-choice', 'true-false', 'short-answer', 'essay'],
    required: [true, 'Question type is required'],
    default: 'multiple-choice'
  },
  options: [{
    text: {
      type: String,
      required: function() {
        return this.type === 'multiple-choice';
      },
      maxlength: [500, 'Option text cannot exceed 500 characters']
    },
    isCorrect: {
      type: Boolean,
      default: false
    }
  }],
  correctAnswer: {
    type: String,
    required: function() {
      return this.type === 'true-false' || this.type === 'short-answer';
    },
    maxlength: [1000, 'Correct answer cannot exceed 1000 characters']
  },
  points: {
    type: Number,
    required: [true, 'Points value is required'],
    min: [1, 'Points must be at least 1'],
    max: [100, 'Points cannot exceed 100']
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true,
    maxlength: [100, 'Subject cannot exceed 100 characters']
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true,
    maxlength: [100, 'Department cannot exceed 100 characters']
  },
  topic: {
    type: String,
    trim: true,
    maxlength: [100, 'Topic cannot exceed 100 characters']
  },
  explanation: {
    type: String,
    maxlength: [2000, 'Explanation cannot exceed 2000 characters']
  },
  image: {
    type: String,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  usageCount: {
    type: Number,
    default: 0,
    min: [0, 'Usage count cannot be negative']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [50, 'Each tag cannot exceed 50 characters']
  }],
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
questionSchema.index({ subject: 1, department: 1, topic: 1 });
questionSchema.index({ createdBy: 1 });
questionSchema.index({ type: 1, difficulty: 1 });
questionSchema.index({ tags: 1 });
questionSchema.index({ isActive: 1, isDeleted: 1 });

// Validation for multiple choice questions
questionSchema.pre('save', function(next) {
  if (this.type === 'multiple-choice') {
    if (!this.options || this.options.length < 2) {
      return next(new Error('Multiple choice questions must have at least 2 options'));
    }
    
    const correctOptions = this.options.filter(option => option.isCorrect);
    if (correctOptions.length === 0) {
      return next(new Error('Multiple choice questions must have at least one correct answer'));
    }
    
    if (correctOptions.length > 1 && this.type === 'multiple-choice') {
      // Allow multiple correct answers for multiple-select type questions
      // but validate that it's intentional
    }
  }
  
  next();
});

// Method to get correct answer(s)
questionSchema.methods.getCorrectAnswer = function() {
  switch (this.type) {
    case 'multiple-choice':
      return this.options.filter(option => option.isCorrect).map(option => option.text);
    case 'true-false':
    case 'short-answer':
      return [this.correctAnswer];
    case 'essay':
      return ['Essay question - manual grading required'];
    default:
      return [];
  }
};

// Method to check if answer is correct
questionSchema.methods.isAnswerCorrect = function(userAnswer) {
  switch (this.type) {
    case 'multiple-choice':
      const correctOptions = this.options.filter(option => option.isCorrect);
      if (Array.isArray(userAnswer)) {
        // Multiple select
        return JSON.stringify(userAnswer.sort()) === 
               JSON.stringify(correctOptions.map(opt => opt.text).sort());
      } else {
        // Single select
        return correctOptions.some(option => option.text === userAnswer);
      }
    case 'true-false':
      return this.correctAnswer.toLowerCase() === userAnswer.toLowerCase();
    case 'short-answer':
      return this.correctAnswer.toLowerCase().trim() === userAnswer.toLowerCase().trim();
    case 'essay':
      return null; // Manual grading required
    default:
      return false;
  }
};

module.exports = mongoose.model('Question', questionSchema);

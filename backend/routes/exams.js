const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const Result = require('../models/Result');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @desc    Get all exams with different access levels
// @route   GET /api/exams
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      subject,
      department
    } = req.query;

    // Build query based on user role
    let query = { isDeleted: false };
    
    // If student, only show active exams that are assigned to them or public AND match their department
    if (req.user.role === 'student') {
      const currentDate = new Date();
      const studentDepartment = req.user.profile?.department;
      
      query.$and = [
        {
          $or: [
            { 'assignedTo.user': req.user.id },
            { assignedTo: { $size: 0 } } // Public exams (no specific assignments)
          ]
        },
        {
          startDate: { $lte: currentDate },
          endDate: { $gte: currentDate },
          status: { $in: ['active', 'scheduled'] }
        }
      ];
      
      // Filter by student's department if they have one set
      if (studentDepartment) {
        query.department = studentDepartment;
      }
    }

    // Add filters
    if (status) query.status = status;
    if (subject) query.subject = subject;
    if (department) query.department = department;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const exams = await Exam.find(query)
      .populate('createdBy', 'name username')
      .populate('questions')
      .sort({ createdAt: -1 })
      .limit(limitNum)
      .skip(skip);

    // Update exam statuses based on current date and check attempt status for students
    let updatedExams;
    if (req.user.role === 'student') {
      // Check if student has already attempted each exam
      const examIds = exams.map(exam => exam._id);
      const existingResults = await Result.find({
        student: req.user.id,
        exam: { $in: examIds },
        status: { $in: ['completed', 'submitted', 'evaluated'] }
      }).select('exam');

      const completedExamIds = new Set(existingResults.map(result => result.exam.toString()));

      updatedExams = exams.map(exam => {
        exam.updateStatus();
        const examObj = exam.toObject();
        examObj.hasAttempted = completedExamIds.has(exam._id.toString());
        examObj.canTakeExam = !examObj.hasAttempted && exam.status === 'active';
        return examObj;
      });
    } else {
      updatedExams = exams.map(exam => {
        exam.updateStatus();
        return exam;
      });
    }

    const total = await Exam.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        exams: updatedExams,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalExams: total,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      }
    });
  } catch (error) {
    console.error('Get exams error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch exams'
    });
  }
});

// @desc    Get exam by ID
// @route   GET /api/exams/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const exam = await Exam.findOne({
      _id: req.params.id,
      isDeleted: false
    })
    .populate('createdBy', 'name username')
    .populate({
      path: 'questions',
      select: req.user.role === 'admin' ? 
        'question type options correctAnswer points difficulty subject department topic explanation' :
        'question type options points difficulty' // Hide correct answers for students
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Check if student has access to this exam
    if (req.user.role === 'student') {
      const isAssigned = exam.assignedTo.some(assignment => 
        assignment.user.toString() === req.user.id
      ) || exam.assignedTo.length === 0; // Public exam
      
      if (!isAssigned) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this exam'
        });
      }
      
      // Check if exam is active
      const currentDate = new Date();
      if (currentDate < exam.startDate || currentDate > exam.endDate) {
        return res.status(403).json({
          success: false,
          message: 'Exam is not currently available'
        });
      }
      
      // Check if student has already attempted this exam (RETAKE PREVENTION)
      const existingResult = await Result.findOne({
        student: req.user.id,
        exam: req.params.id,
        status: { $in: ['completed', 'submitted', 'evaluated'] }
      });

      if (existingResult) {
        return res.status(403).json({
          success: false,
          message: 'You have already taken this exam and cannot retake it',
          error: 'EXAM_ALREADY_TAKEN',
          data: {
            attemptDate: existingResult.submittedAt,
            score: existingResult.score,
            status: existingResult.status
          }
        });
      }
    }

    // Update exam status
    exam.updateStatus();
    await exam.save();

    res.json({
      success: true,
      data: { exam }
    });
  } catch (error) {
    console.error('Get exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch exam'
    });
  }
});

// Validation middleware for creating/updating exams
const examValidation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('subject')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Subject is required and must be less than 100 characters'),
  body('department')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Department is required and must be less than 100 characters'),
  body('semester')
    .isIn(['1st Semester', '2nd Semester', '3rd Semester', '4th Semester', '5th Semester', '6th Semester', '7th Semester', '8th Semester'])
    .withMessage('Invalid semester value'),
  body('duration')
    .isInt({ min: 1, max: 480 })
    .withMessage('Duration must be between 1 and 480 minutes'),
  body('totalMarks')
    .isInt({ min: 1 })
    .withMessage('Total marks must be at least 1'),
  body('passingMarks')
    .isInt({ min: 0 })
    .withMessage('Passing marks cannot be negative'),
  body('startDate')
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  body('endDate')
    .isISO8601()
    .withMessage('End date must be a valid date')
];

// @desc    Create exam (admin only)
// @route   POST /api/exams
// @access  Private/Admin
router.post('/', protect, authorize('admin'), examValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      title,
      description,
      subject,
      department,
      semester,
      duration,
      totalMarks,
      passingMarks,
      questions,
      startDate,
      endDate,
      instructions,
      settings
    } = req.body;

    // Validate dates
    if (new Date(endDate) <= new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after start date'
      });
    }

    if (passingMarks > totalMarks) {
      return res.status(400).json({
        success: false,
        message: 'Passing marks cannot exceed total marks'
      });
    }

    const newExam = new Exam({
      title,
      description,
      subject,
      department,
      semester,
      duration,
      totalMarks,
      passingMarks,
      questions: questions || [],
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      instructions: instructions || [],
      settings: settings || {},
      createdBy: req.user.id
    });

    // Set initial status based on start date
    newExam.updateStatus();
    
    await newExam.save();
    await newExam.populate('createdBy', 'name username');

    res.status(201).json({
      success: true,
      message: 'Exam created successfully',
      data: { exam: newExam }
    });
  } catch (error) {
    console.error('Create exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create exam',
      error: error.message
    });
  }
});

// @desc    Update exam (admin only)
// @route   PUT /api/exams/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), examValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const exam = await Exam.findOne({
      _id: req.params.id,
      isDeleted: false
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    const {
      title,
      description,
      subject,
      department,
      semester,
      duration,
      totalMarks,
      passingMarks,
      questions,
      startDate,
      endDate,
      instructions,
      settings,
      status
    } = req.body;

    // Update exam fields
    exam.title = title;
    exam.description = description;
    exam.subject = subject;
    exam.department = department;
    exam.semester = semester;
    exam.duration = duration;
    exam.totalMarks = totalMarks;
    exam.passingMarks = passingMarks;
    exam.questions = questions || exam.questions;
    exam.startDate = new Date(startDate);
    exam.endDate = new Date(endDate);
    exam.instructions = instructions || exam.instructions;
    exam.settings = { ...exam.settings, ...settings };
    
    if (status && ['draft', 'scheduled', 'active', 'completed', 'cancelled'].includes(status)) {
      exam.status = status;
    } else {
      exam.updateStatus();
    }

    await exam.save();
    await exam.populate('createdBy', 'name username');

    res.json({
      success: true,
      message: 'Exam updated successfully',
      data: { exam }
    });
  } catch (error) {
    console.error('Update exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update exam',
      error: error.message
    });
  }
});

// @desc    Delete exam (admin only)
// @route   DELETE /api/exams/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const exam = await Exam.findOne({
      _id: req.params.id,
      isDeleted: false
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    exam.isDeleted = true;
    await exam.save();

    res.json({
      success: true,
      message: 'Exam deleted successfully'
    });
  } catch (error) {
    console.error('Delete exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete exam'
    });
  }
});

// @desc    Assign exam to students (admin only)
// @route   POST /api/exams/:id/assign
// @access  Private/Admin
router.post('/:id/assign', protect, authorize('admin'), async (req, res) => {
  try {
    const { studentIds } = req.body;
    
    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Student IDs array is required'
      });
    }

    const exam = await Exam.findOne({
      _id: req.params.id,
      isDeleted: false
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Remove existing assignments and add new ones
    exam.assignedTo = studentIds.map(studentId => ({
      user: studentId,
      assignedDate: new Date()
    }));

    await exam.save();
    await exam.populate('assignedTo.user', 'name username email');

    res.json({
      success: true,
      message: 'Exam assigned to students successfully',
      data: { exam }
    });
  } catch (error) {
    console.error('Assign exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign exam'
    });
  }
});

// @desc    Get questions for a specific exam
// @route   GET /api/exams/:id/questions
// @access  Private/Admin
router.get('/:id/questions', protect, authorize('admin'), async (req, res) => {
  try {
    const exam = await Exam.findOne({
      _id: req.params.id,
      isDeleted: false
    }).populate({
      path: 'questions',
      select: 'question type options correctAnswer points difficulty subject department topic explanation createdBy createdAt',
      populate: {
        path: 'createdBy',
        select: 'name username'
      }
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    res.json({
      success: true,
      data: {
        examTitle: exam.title,
        examId: exam._id,
        subject: exam.subject,
        department: exam.department,
        questions: exam.questions,
        totalQuestions: exam.questions.length,
        totalMarks: exam.questions.reduce((sum, q) => sum + q.points, 0)
      }
    });
  } catch (error) {
    console.error('Get exam questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch exam questions'
    });
  }
});

// @desc    Add questions to exam
// @route   POST /api/exams/:id/questions
// @access  Private/Admin
router.post('/:id/questions', protect, authorize('admin'), async (req, res) => {
  try {
    const { questionIds } = req.body;
    
    if (!Array.isArray(questionIds) || questionIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Question IDs array is required'
      });
    }

    const exam = await Exam.findOne({
      _id: req.params.id,
      isDeleted: false
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Verify that all questions exist and are active
    const questions = await Question.find({
      _id: { $in: questionIds },
      isDeleted: false,
      isActive: true
    });

    if (questions.length !== questionIds.length) {
      return res.status(400).json({
        success: false,
        message: 'Some questions not found or inactive'
      });
    }

    // Add questions to exam (avoid duplicates)
    const newQuestionIds = questionIds.filter(id => 
      !exam.questions.some(existingId => existingId.toString() === id)
    );
    
    exam.questions.push(...newQuestionIds);
    
    // Update total marks
    const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
    exam.totalMarks = exam.totalMarks + totalPoints;

    await exam.save();
    await exam.populate({
      path: 'questions',
      populate: { path: 'createdBy', select: 'name username' }
    });

    res.json({
      success: true,
      message: `${newQuestionIds.length} questions added to exam successfully`,
      data: { 
        exam,
        addedQuestions: newQuestionIds.length
      }
    });
  } catch (error) {
    console.error('Add exam questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add questions to exam'
    });
  }
});

// @desc    Remove question from exam
// @route   DELETE /api/exams/:examId/questions/:questionId
// @access  Private/Admin
router.delete('/:examId/questions/:questionId', protect, authorize('admin'), async (req, res) => {
  try {
    const { examId, questionId } = req.params;

    const exam = await Exam.findOne({
      _id: examId,
      isDeleted: false
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    // Remove question from exam
    const initialLength = exam.questions.length;
    exam.questions = exam.questions.filter(id => id.toString() !== questionId);
    
    if (exam.questions.length === initialLength) {
      return res.status(400).json({
        success: false,
        message: 'Question is not associated with this exam'
      });
    }

    // Update total marks
    exam.totalMarks = Math.max(0, exam.totalMarks - question.points);

    await exam.save();

    res.json({
      success: true,
      message: 'Question removed from exam successfully',
      data: { 
        examId: exam._id,
        removedQuestionId: questionId,
        remainingQuestions: exam.questions.length
      }
    });
  } catch (error) {
    console.error('Remove exam question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove question from exam'
    });
  }
});

// @desc    Get available questions for exam (filtered by subject/department)
// @route   GET /api/exams/:id/available-questions
// @access  Private/Admin
router.get('/:id/available-questions', protect, authorize('admin'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      difficulty,
      type,
      topic,
      search
    } = req.query;

    const exam = await Exam.findOne({
      _id: req.params.id,
      isDeleted: false
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Build query to find available questions
    let query = {
      isDeleted: false,
      isActive: true,
      subject: exam.subject,
      department: exam.department,
      _id: { $nin: exam.questions } // Exclude already added questions
    };

    if (difficulty) query.difficulty = difficulty;
    if (type) query.type = type;
    if (topic) query.topic = new RegExp(topic, 'i');
    if (search) {
      query.$or = [
        { question: new RegExp(search, 'i') },
        { topic: new RegExp(search, 'i') },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const questions = await Question.find(query)
      .populate('createdBy', 'name username')
      .sort({ createdAt: -1 })
      .limit(limitNum)
      .skip(skip);

    const total = await Question.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        examTitle: exam.title,
        examSubject: exam.subject,
        examDepartment: exam.department,
        questions,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalQuestions: total,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      }
    });
  } catch (error) {
    console.error('Get available questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available questions'
    });
  }
});

// @desc    Create question directly for exam
// @route   POST /api/exams/:id/questions/create
// @access  Private/Admin
router.post('/:id/questions/create', protect, authorize('admin'), [
  body('question')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Question must be between 10 and 1000 characters'),
  body('type')
    .isIn(['multiple-choice', 'true-false', 'short-answer', 'essay'])
    .withMessage('Invalid question type'),
  body('points')
    .isInt({ min: 1, max: 100 })
    .withMessage('Points must be between 1 and 100'),
  body('difficulty')
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Difficulty must be easy, medium, or hard')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const exam = await Exam.findOne({
      _id: req.params.id,
      isDeleted: false
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    const {
      question,
      type,
      options,
      correctAnswer,
      points,
      difficulty,
      topic,
      explanation,
      tags
    } = req.body;

    // Additional validation for multiple choice questions
    if (type === 'multiple-choice') {
      if (!options || !Array.isArray(options) || options.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Multiple choice questions must have at least 2 options'
        });
      }

      const correctOptions = options.filter(opt => opt.isCorrect);
      if (correctOptions.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Multiple choice questions must have at least one correct answer'
        });
      }
    }

    // Create question with exam's subject and department
    const newQuestion = new Question({
      question,
      type,
      options: type === 'multiple-choice' ? options : undefined,
      correctAnswer: type !== 'multiple-choice' ? correctAnswer : undefined,
      points,
      difficulty,
      subject: exam.subject,
      department: exam.department,
      topic,
      explanation,
      tags: tags || [],
      createdBy: req.user.id
    });

    await newQuestion.save();
    await newQuestion.populate('createdBy', 'name username');

    // Add question to exam
    exam.questions.push(newQuestion._id);
    exam.totalMarks += points;
    await exam.save();

    res.status(201).json({
      success: true,
      message: 'Question created and added to exam successfully',
      data: { 
        question: newQuestion,
        examId: exam._id,
        totalQuestionsInExam: exam.questions.length
      }
    });
  } catch (error) {
    console.error('Create exam question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create question for exam',
      error: error.message
    });
  }
});

module.exports = router;

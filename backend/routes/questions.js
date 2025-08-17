const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const Question = require('../models/Question');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @desc    Get all questions with filtering and pagination
// @route   GET /api/questions
// @access  Private (Admin gets all, Students get filtered by department)
router.get('/', protect, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      subject,
      department,
      difficulty,
      type,
      topic,
      search
    } = req.query;

    // Build query object
    let query = { isDeleted: false };

    if (subject) query.subject = subject;
    if (department) query.department = department;
    if (difficulty) query.difficulty = difficulty;
    if (type) query.type = type;
    if (topic) query.topic = new RegExp(topic, 'i');
    if (search) {
      query.$or = [
        { question: new RegExp(search, 'i') },
        { subject: new RegExp(search, 'i') },
        { department: new RegExp(search, 'i') },
        { topic: new RegExp(search, 'i') }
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
    console.error('Get questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch questions'
    });
  }
});

// @desc    Get unique subjects and departments for filters
// @route   GET /api/questions/meta/filters
// @access  Private/Admin
router.get('/meta/filters', protect, authorize('admin'), async (req, res) => {
  try {
    const subjects = await Question.distinct('subject', { isDeleted: false });
    const departments = await Question.distinct('department', { isDeleted: false });
    const topics = await Question.distinct('topic', { isDeleted: false });

    res.json({
      success: true,
      data: {
        subjects: subjects.filter(Boolean),
        departments: departments.filter(Boolean),
        topics: topics.filter(Boolean)
      }
    });
  } catch (error) {
    console.error('Get filters error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch filter options'
    });
  }
});

// @desc    Get single question by ID
// @route   GET /api/questions/:id
// @access  Private/Admin
router.get('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const question = await Question.findOne({ 
      _id: req.params.id, 
      isDeleted: false 
    }).populate('createdBy', 'name username');

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    res.json({
      success: true,
      data: { question }
    });
  } catch (error) {
    console.error('Get question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch question'
    });
  }
});

// Validation middleware for creating/updating questions
const questionValidation = [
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
    .withMessage('Difficulty must be easy, medium, or hard'),
  body('subject')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Subject is required and must be less than 100 characters'),
  body('department')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Department is required and must be less than 100 characters')
];

// @desc    Create new question
// @route   POST /api/questions
// @access  Private/Admin
router.post('/', protect, authorize('admin'), questionValidation, async (req, res) => {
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
      question,
      type,
      options,
      correctAnswer,
      points,
      difficulty,
      subject,
      department,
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

    // Additional validation for true/false and short answer questions
    if ((type === 'true-false' || type === 'short-answer') && !correctAnswer) {
      return res.status(400).json({
        success: false,
        message: `${type} questions must have a correct answer`
      });
    }

    const newQuestion = new Question({
      question,
      type,
      options: type === 'multiple-choice' ? options : undefined,
      correctAnswer: type !== 'multiple-choice' ? correctAnswer : undefined,
      points,
      difficulty,
      subject,
      department,
      topic,
      explanation,
      tags: tags || [],
      createdBy: req.user.id
    });

    await newQuestion.save();
    await newQuestion.populate('createdBy', 'name username');

    res.status(201).json({
      success: true,
      message: 'Question created successfully',
      data: { question: newQuestion }
    });
  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create question',
      error: error.message
    });
  }
});

// @desc    Update question
// @route   PUT /api/questions/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), questionValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const question = await Question.findOne({ 
      _id: req.params.id, 
      isDeleted: false 
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    const {
      question: questionText,
      type,
      options,
      correctAnswer,
      points,
      difficulty,
      subject,
      department,
      topic,
      explanation,
      tags,
      isActive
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

    // Update question fields
    question.question = questionText;
    question.type = type;
    question.options = type === 'multiple-choice' ? options : [];
    question.correctAnswer = type !== 'multiple-choice' ? correctAnswer : undefined;
    question.points = points;
    question.difficulty = difficulty;
    question.subject = subject;
    question.department = department;
    question.topic = topic;
    question.explanation = explanation;
    question.tags = tags || [];
    if (typeof isActive === 'boolean') {
      question.isActive = isActive;
    }

    await question.save();
    await question.populate('createdBy', 'name username');

    res.json({
      success: true,
      message: 'Question updated successfully',
      data: { question }
    });
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update question',
      error: error.message
    });
  }
});

// @desc    Delete question (soft delete)
// @route   DELETE /api/questions/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const question = await Question.findOne({ 
      _id: req.params.id, 
      isDeleted: false 
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    question.isDeleted = true;
    question.isActive = false;
    await question.save();

    res.json({
      success: true,
      message: 'Question deleted successfully'
    });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete question'
    });
  }
});

// @desc    Toggle question active status
// @route   PATCH /api/questions/:id/toggle
// @access  Private/Admin
router.patch('/:id/toggle', protect, authorize('admin'), async (req, res) => {
  try {
    const question = await Question.findOne({ 
      _id: req.params.id, 
      isDeleted: false 
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    question.isActive = !question.isActive;
    await question.save();
    await question.populate('createdBy', 'name username');

    res.json({
      success: true,
      message: `Question ${question.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { question }
    });
  } catch (error) {
    console.error('Toggle question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle question status'
    });
  }
});

module.exports = router;

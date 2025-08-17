const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const Result = require('../models/Result');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @desc    Get user results
// @route   GET /api/results
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      exam,
      status
    } = req.query;

    // Build query based on user role
    let query = { isDeleted: false };
    
    if (req.user.role === 'student') {
      query.student = req.user.id;
    }
    
    // Add filters
    if (exam) query.exam = exam;
    if (status) query.status = status;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const results = await Result.find(query)
      .populate('student', 'name username email')
      .populate('exam', 'title subject department duration totalMarks')
      .sort({ createdAt: -1 })
      .limit(limitNum)
      .skip(skip);

    const total = await Result.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        results,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalResults: total,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      }
    });
  } catch (error) {
    console.error('Get results error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch results'
    });
  }
});

// @desc    Submit exam result
// @route   POST /api/results
// @access  Private
router.post('/', protect, [
  body('examId')
    .isMongoId()
    .withMessage('Valid exam ID is required'),
  body('answers')
    .isObject()
    .withMessage('Answers object is required')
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

    const { examId, answers, startTime, endTime } = req.body;
    const studentId = req.user.id;

    // STEP 1: Check if student has already submitted this exam (RETAKE PREVENTION)
    const existingResult = await Result.findOne({
      student: studentId,
      exam: examId,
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

    // STEP 2: Validate exam exists and is active
    const exam = await Exam.findOne({
      _id: examId,
      isDeleted: false
    }).populate('questions');

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found or has been deleted'
      });
    }

    // Check if exam is currently active
    const currentDate = new Date();
    if (currentDate < exam.startDate || currentDate > exam.endDate) {
      return res.status(403).json({
        success: false,
        message: 'Exam is not currently available for submission'
      });
    }

    // STEP 3: Check if student has access to this exam
    const hasAccess = exam.assignedTo.some(assignment => 
      assignment.user.toString() === studentId
    ) || exam.assignedTo.length === 0; // Public exam
    
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this exam'
      });
    }

    // STEP 4: Evaluate answers and calculate score
    let totalScore = 0;
    let maxScore = 0;
    const processedAnswers = [];

    for (const question of exam.questions) {
      maxScore += question.points;
      const studentAnswer = answers[question._id.toString()];
      let isCorrect = false;
      let earnedPoints = 0;

      if (question.type === 'multiple-choice') {
        // For multiple choice, check if selected option is correct
        if (studentAnswer !== undefined && question.options[studentAnswer]?.isCorrect) {
          isCorrect = true;
          earnedPoints = question.points;
          totalScore += earnedPoints;
        }
      } else if (question.type === 'true-false') {
        // For true/false, compare with correct answer
        if (studentAnswer !== undefined && studentAnswer.toString() === question.correctAnswer.toString()) {
          isCorrect = true;
          earnedPoints = question.points;
          totalScore += earnedPoints;
        }
      } else if (question.type === 'short-answer') {
        // For short answer, do basic string comparison (case-insensitive)
        if (studentAnswer && typeof studentAnswer === 'string') {
          const normalizedAnswer = studentAnswer.toLowerCase().trim();
          const normalizedCorrect = question.correctAnswer.toLowerCase().trim();
          if (normalizedAnswer === normalizedCorrect) {
            isCorrect = true;
            earnedPoints = question.points;
            totalScore += earnedPoints;
          }
        }
      }
      // Note: Essay questions would need manual grading, so we skip auto-scoring for them

      // Format answers according to Result model schema
      processedAnswers.push({
        question: question._id,
        answer: studentAnswer,
        isCorrect,
        pointsEarned: earnedPoints
      });
    }

    const scorePercentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
    const passed = scorePercentage >= (exam.passingMarks || 40);

    // STEP 5: Get the next attempt number
    const attemptCount = await Result.countDocuments({
      student: studentId,
      exam: examId
    });
    const attemptNumber = attemptCount + 1;

    // Calculate grade based on percentage
    const calculateGrade = (percentage) => {
      if (percentage >= 95) return 'A+';
      if (percentage >= 90) return 'A';
      if (percentage >= 85) return 'B+';
      if (percentage >= 80) return 'B';
      if (percentage >= 75) return 'C+';
      if (percentage >= 70) return 'C';
      if (percentage >= 60) return 'D';
      return 'F';
    };

    // STEP 6: Create and save the result
    const newResult = new Result({
      student: studentId,
      exam: examId,
      answers: processedAnswers,
      score: scorePercentage,
      totalMarks: maxScore,
      marksObtained: totalScore, // Use correct field name
      percentage: scorePercentage,
      grade: calculateGrade(scorePercentage),
      attemptNumber,
      status: 'completed',
      startTime: startTime ? new Date(startTime) : new Date(Date.now() - 30 * 60 * 1000),
      endTime: endTime ? new Date(endTime) : new Date(),
      timeTaken: startTime && endTime ? 
        Math.round((new Date(endTime) - new Date(startTime)) / (1000 * 60)) : // in minutes
        exam.duration // fallback to exam duration
    });

    await newResult.save();
    await newResult.populate([
      { path: 'student', select: 'name username email' },
      { path: 'exam', select: 'title subject department duration totalMarks passingMarks' }
    ]);
    
    res.status(201).json({
      success: true,
      message: 'Exam submitted and evaluated successfully',
      data: {
        result: {
          id: newResult._id,
          score: scorePercentage,
          earnedMarks: totalScore,
          totalMarks: maxScore,
          passed,
          attemptNumber,
          status: newResult.status,
          submittedAt: newResult.endTime,
          timeTaken: newResult.timeTaken,
          exam: newResult.exam
        },
        summary: {
          totalQuestions: exam.questions.length,
          correctAnswers: processedAnswers.filter(r => r.isCorrect).length,
          incorrectAnswers: processedAnswers.filter(r => !r.isCorrect).length,
          scorePercentage,
          grade: calculateGrade(scorePercentage)
        }
      }
    });

  } catch (error) {
    console.error('Submit exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit exam',
      error: error.message
    });
  }
});

module.exports = router;

const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Result = require('./backend/models/Result');
const User = require('./backend/models/User');
const Exam = require('./backend/models/Exam');

async function testRetakePrevention() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/online-exam-system', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Find a student and an exam
    const student = await User.findOne({ role: 'student' });
    const exam = await Exam.findOne({ isDeleted: false });

    if (!student) {
      console.log('❌ No student found. Please create a student user first.');
      return;
    }

    if (!exam) {
      console.log('❌ No exam found. Please create an exam first.');
      return;
    }

    console.log(`📚 Using student: ${student.name} (ID: ${student._id})`);
    console.log(`📝 Using exam: ${exam.title} (ID: ${exam._id})`);

    // Check if result already exists
    const existingResult = await Result.findOne({
      student: student._id,
      exam: exam._id
    });

    if (existingResult) {
      console.log('📊 Result record already exists:');
      console.log(`   Status: ${existingResult.status}`);
      console.log(`   Attempt Number: ${existingResult.attemptNumber}`);
      console.log('✅ Exam retake prevention should be active for this student-exam combination');
    } else {
      console.log('📊 Creating a sample result record to test retake prevention...');
      
      // Create a sample result record
      const sampleResult = new Result({
        student: student._id,
        exam: exam._id,
        answers: [{
          question: exam.questions[0] || new mongoose.Types.ObjectId(),
          answer: 0,
          isCorrect: true,
          pointsEarned: 5,
          timeTaken: 30
        }],
        score: 85,
        totalMarks: 100,
        marksObtained: 85,
        percentage: 85,
        grade: 'B+',
        status: 'completed',
        startTime: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
        endTime: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        timeTaken: 30,
        attemptNumber: 1
      });

      await sampleResult.save();
      console.log('✅ Sample result record created successfully');
      console.log(`   Status: ${sampleResult.status}`);
      console.log(`   Score: ${sampleResult.percentage}%`);
      console.log(`   Grade: ${sampleResult.grade}`);
    }

    console.log('\n🧪 Testing Backend API Behavior:');
    console.log('When the student tries to access this exam:');
    console.log('1. GET /api/exams - Should show hasAttempted: true, canTakeExam: false');
    console.log('2. GET /api/exams/:id - Should return 403 error with "already taken" message');
    console.log('\n🎭 Testing Frontend Behavior:');
    console.log('1. Student exam list should show exam as "Completed" with "Already Taken" button');
    console.log('2. Direct access to exam URL should show error message');
    
    console.log('\n✅ Test setup complete! Try accessing the exam as the student to verify retake prevention.');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the test
testRetakePrevention();

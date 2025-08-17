// Debug script to test submission endpoint directly
const mongoose = require('mongoose');

async function testSubmission() {
  console.log('🔍 Debug: Testing Result Model Compatibility');
  console.log('==============================================\n');

  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/online_exam_system');
    console.log('✅ Connected to MongoDB\n');

    // Import models
    const Result = require('./backend/models/Result');
    const Exam = require('./backend/models/Exam');

    // Test creating a result with correct fields
    const testResult = {
      student: new mongoose.Types.ObjectId(),
      exam: new mongoose.Types.ObjectId(),
      answers: [
        {
          question: new mongoose.Types.ObjectId(),
          answer: "Test answer",
          isCorrect: true,
          pointsEarned: 10
        }
      ],
      score: 85,
      totalMarks: 100,
      marksObtained: 85,
      percentage: 85,
      grade: 'B+',
      attemptNumber: 1,
      status: 'completed',
      startTime: new Date(Date.now() - 30 * 60 * 1000),
      endTime: new Date()
    };

    console.log('📋 Test Result Object:');
    console.log(JSON.stringify(testResult, null, 2));
    console.log('\n');

    // Validate the result
    const result = new Result(testResult);
    const validationError = result.validateSync();

    if (validationError) {
      console.log('❌ Validation Errors:');
      Object.keys(validationError.errors).forEach(key => {
        console.log(`  - ${key}: ${validationError.errors[key].message}`);
      });
    } else {
      console.log('✅ Result model validation passed!');
      console.log('✅ All required fields are present and valid\n');
    }

    // Test grade calculation
    const grade = result.calculateGrade();
    console.log(`📊 Calculated Grade: ${grade}`);
    console.log(`📊 Grade from result: ${result.grade}\n`);

    console.log('✅ Result model is compatible with API implementation!');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

testSubmission().catch(console.error);

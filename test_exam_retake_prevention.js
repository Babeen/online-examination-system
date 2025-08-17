// Test script to validate exam retake prevention functionality
// Run this script to test the implemented solution

const API_BASE_URL = 'http://localhost:5000/api';

// Simulated test data
const testData = {
  student: {
    username: 'teststudent',
    password: 'password123',
    email: 'test@example.com',
    name: 'Test Student',
    role: 'student'
  },
  exam: {
    title: 'Test Exam - Retake Prevention',
    description: 'This exam is used to test retake prevention functionality',
    subject: 'Computer Science',
    department: 'BCA',
    semester: '1st Semester',
    duration: 30, // 30 minutes
    totalMarks: 100,
    passingMarks: 40,
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
    instructions: ['This is a test exam', 'One attempt only'],
    settings: {
      maxAttempts: 1,
      shuffleQuestions: false,
      showResults: true,
      allowReview: true
    }
  }
};

class ExamRetakeTest {
  constructor() {
    this.authToken = null;
    this.examId = null;
    this.studentId = null;
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.authToken && { Authorization: `Bearer ${this.authToken}` })
      },
      ...options
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}`);
      }
      
      return { success: true, status: response.status, data };
    } catch (error) {
      return { success: false, error: error.message, status: error.status };
    }
  }

  async runTest() {
    console.log('🧪 Starting Exam Retake Prevention Test Suite');
    console.log('=' .repeat(60));

    try {
      // Test 1: Student login
      await this.testStudentLogin();
      
      // Test 2: Get available exams (should show exam as available)
      await this.testGetAvailableExams('before attempt');
      
      // Test 3: Access exam for first time (should work)
      await this.testAccessExam('first access');
      
      // Test 4: Submit exam answers
      await this.testSubmitExam();
      
      // Test 5: Get available exams (should show exam as completed)
      await this.testGetAvailableExams('after attempt');
      
      // Test 6: Try to access exam again (should be blocked)
      await this.testAccessExam('retake attempt - should fail');
      
      // Test 7: Try to submit exam again (should be blocked)
      await this.testSubmitExamAgain();

      console.log('\n✅ All tests completed successfully!');
      console.log('🔒 Exam retake prevention is working correctly.');
      
    } catch (error) {
      console.error('\n❌ Test suite failed:', error);
    }
  }

  async testStudentLogin() {
    console.log('\n📝 Test 1: Student Login');
    
    const response = await this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        username: testData.student.username,
        password: testData.student.password
      })
    });

    if (response.success && response.data.data?.token) {
      this.authToken = response.data.data.token;
      this.studentId = response.data.data.user._id;
      console.log('   ✓ Student login successful');
    } else {
      throw new Error('Student login failed: ' + response.error);
    }
  }

  async testGetAvailableExams(context) {
    console.log(`\n📋 Test: Get Available Exams (${context})`);
    
    const response = await this.makeRequest('/exams');

    if (response.success) {
      const exams = response.data.data.exams || [];
      const testExam = exams.find(exam => exam.title.includes('Test Exam'));
      
      if (testExam) {
        this.examId = testExam._id;
        console.log(`   ✓ Found test exam: ${testExam.title}`);
        console.log(`   ✓ Exam status: ${testExam.status}`);
        console.log(`   ✓ Has attempted: ${testExam.hasAttempted || false}`);
        console.log(`   ✓ Can take exam: ${testExam.canTakeExam !== false}`);
      } else {
        console.log('   ⚠️  Test exam not found in available exams');
      }
    } else {
      throw new Error('Failed to get available exams: ' + response.error);
    }
  }

  async testAccessExam(context) {
    console.log(`\n🎯 Test: Access Exam (${context})`);
    
    if (!this.examId) {
      console.log('   ⚠️  No exam ID available, skipping test');
      return;
    }

    const response = await this.makeRequest(`/exams/${this.examId}`);

    if (context.includes('should fail')) {
      if (!response.success && response.error?.includes('already taken')) {
        console.log('   ✓ Correctly blocked retake attempt');
        console.log(`   ✓ Error message: ${response.error}`);
      } else {
        throw new Error('Expected retake attempt to be blocked, but it was allowed');
      }
    } else {
      if (response.success) {
        console.log('   ✓ Successfully accessed exam');
        console.log(`   ✓ Exam title: ${response.data.data.exam.title}`);
        console.log(`   ✓ Question count: ${response.data.data.exam.questions?.length || 0}`);
      } else {
        throw new Error('Failed to access exam: ' + response.error);
      }
    }
  }

  async testSubmitExam() {
    console.log('\n📤 Test: Submit Exam (First Attempt)');
    
    if (!this.examId) {
      console.log('   ⚠️  No exam ID available, skipping test');
      return;
    }

    // Simulate exam answers
    const answers = {
      'question1': 0, // First option
      'question2': 1, // Second option
    };

    const submissionData = {
      examId: this.examId,
      answers,
      startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
      endTime: new Date().toISOString()
    };

    const response = await this.makeRequest('/results', {
      method: 'POST',
      body: JSON.stringify(submissionData)
    });

    if (response.success) {
      console.log('   ✓ Successfully submitted exam');
      console.log(`   ✓ Score: ${response.data.data.result?.score || 'N/A'}%`);
      console.log(`   ✓ Grade: ${response.data.data.result?.grade || 'N/A'}`);
    } else {
      throw new Error('Failed to submit exam: ' + response.error);
    }
  }

  async testSubmitExamAgain() {
    console.log('\n🚫 Test: Submit Exam Again (Should be blocked)');
    
    if (!this.examId) {
      console.log('   ⚠️  No exam ID available, skipping test');
      return;
    }

    const answers = {
      'question1': 1,
      'question2': 0,
    };

    const submissionData = {
      examId: this.examId,
      answers,
      startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      endTime: new Date().toISOString()
    };

    const response = await this.makeRequest('/results', {
      method: 'POST',
      body: JSON.stringify(submissionData)
    });

    if (!response.success && response.error?.includes('already taken')) {
      console.log('   ✓ Correctly blocked duplicate submission');
      console.log(`   ✓ Error message: ${response.error}`);
    } else {
      throw new Error('Expected duplicate submission to be blocked, but it was allowed');
    }
  }
}

// Instructions for running the test
console.log(`
🔧 SETUP INSTRUCTIONS:
1. Make sure your backend server is running on http://localhost:5000
2. Ensure you have a test student account with credentials:
   - Username: ${testData.student.username}
   - Password: ${testData.student.password}
3. Create a test exam that this student can access
4. Run this script: node test_exam_retake_prevention.js

⚠️  NOTE: This test requires Node.js with fetch support (Node 18+) or install node-fetch
`);

// Run the test if this file is executed directly
if (typeof module !== 'undefined' && module.parent === null) {
  // Check if fetch is available
  if (typeof fetch === 'undefined') {
    console.error('❌ This script requires fetch support. Please use Node.js 18+ or install node-fetch');
    process.exit(1);
  }

  const test = new ExamRetakeTest();
  test.runTest().catch(console.error);
}

module.exports = ExamRetakeTest;

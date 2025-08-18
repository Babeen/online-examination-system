const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Question = require('./models/Question');
const Exam = require('./models/Exam');

// Connect to MongoDB
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/online_exam_system', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Question.deleteMany({});
    await Exam.deleteMany({});

    console.log('👤 Creating admin user...');
    // Create admin user
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@oes.com',
      password: 'admin123',
      name: 'System Administrator',
      role: 'admin'
    });

    console.log('👥 Creating sample students...');
    // Create sample students
    const students = await User.create([
      {
        username: 'student',
        email: 'student@oes.com',
        password: 'student123',
        name: 'John Doe',
        role: 'student',
        profile: {
          studentId: 'STU001',
          department: 'Computer Science',
          year: 3,
          course: 'Engineering'
        }
      },
      {
        username: 'alice',
        email: 'alice@oes.com',
        password: 'alice123',
        name: 'Alice Smith',
        role: 'student',
        profile: {
          studentId: 'STU002',
          department: 'Information Technology',
          year: 2,
          course: 'Engineering'
        }
      },
      {
        username: 'bob',
        email: 'bob@oes.com',
        password: 'bob123',
        name: 'Bob Johnson',
        role: 'student',
        profile: {
          studentId: 'STU003',
          department: 'Software Engineering',
          year: 4,
          course: 'Engineering'
        }
      }
    ]);

    console.log('❓ Creating sample questions...');
    // Create sample questions
    const jsQuestions = await Question.create([
      {
        question: 'What is the primary purpose of React Hooks?',
        type: 'multiple-choice',
        options: [
          { text: 'To replace class components entirely', isCorrect: false },
          { text: 'To allow state and lifecycle methods in functional components', isCorrect: true },
          { text: 'To improve performance of React applications', isCorrect: false },
          { text: 'To handle routing in React applications', isCorrect: false }
        ],
        points: 5,
        difficulty: 'medium',
        subject: 'Frontend Development',
        department: 'React',
        topic: 'Hooks',
        explanation: 'React Hooks allow functional components to have state and lifecycle methods, previously only available in class components.',
        createdBy: adminUser._id,
        tags: ['react', 'hooks', 'functional-components']
      },
      {
        question: 'Which Hook is used for managing state in functional components?',
        type: 'multiple-choice',
        options: [
          { text: 'useEffect', isCorrect: false },
          { text: 'useState', isCorrect: true },
          { text: 'useContext', isCorrect: false },
          { text: 'useReducer', isCorrect: false }
        ],
        points: 5,
        difficulty: 'easy',
        subject: 'Frontend Development',
        department: 'React',
        topic: 'State Management',
        explanation: 'useState is the Hook used for managing state in functional components.',
        createdBy: adminUser._id,
        tags: ['react', 'useState', 'state']
      },
      {
        question: 'What does the useEffect Hook replace from class components?',
        type: 'multiple-choice',
        options: [
          { text: 'constructor', isCorrect: false },
          { text: 'render', isCorrect: false },
          { text: 'componentDidMount and componentDidUpdate', isCorrect: true },
          { text: 'setState', isCorrect: false }
        ],
        points: 5,
        difficulty: 'medium',
        subject: 'Frontend Development',
        department: 'React',
        topic: 'Side Effects',
        explanation: 'useEffect replaces lifecycle methods like componentDidMount and componentDidUpdate.',
        createdBy: adminUser._id,
        tags: ['react', 'useEffect', 'lifecycle']
      }
    ]);

    const programmingQuestions = await Question.create([
      {
        question: 'Which of the following is NOT a primitive data type in JavaScript?',
        type: 'multiple-choice',
        options: [
          { text: 'string', isCorrect: false },
          { text: 'number', isCorrect: false },
          { text: 'boolean', isCorrect: false },
          { text: 'array', isCorrect: true }
        ],
        points: 4,
        difficulty: 'easy',
        subject: 'Programming',
        department: 'JavaScript',
        topic: 'Data Types',
        explanation: 'Array is not a primitive data type in JavaScript. It is an object.',
        createdBy: adminUser._id,
        tags: ['javascript', 'data-types', 'primitives']
      },
      {
        question: 'What is the difference between "let" and "var" in JavaScript?',
        type: 'multiple-choice',
        options: [
          { text: 'There is no difference', isCorrect: false },
          { text: 'let has block scope, var has function scope', isCorrect: true },
          { text: 'var has block scope, let has function scope', isCorrect: false },
          { text: 'let is used for constants only', isCorrect: false }
        ],
        points: 6,
        difficulty: 'medium',
        subject: 'Programming',
        department: 'JavaScript',
        topic: 'Variables',
        explanation: 'let has block scope while var has function scope.',
        createdBy: adminUser._id,
        tags: ['javascript', 'variables', 'scope']
      }
    ]);

    console.log('📝 Creating sample exams...');
    // Create sample exams
    const reactExam = await Exam.create({
      title: 'React Components & Hooks',
      description: 'Understanding React components, state management, and hooks.',
      subject: 'Frontend Development',
      department: 'React',
      duration: 90,
      totalMarks: 15,
      passingMarks: 9,
      questions: jsQuestions.map(q => q._id),
      startDate: new Date(Date.now() - 86400000), // Yesterday
      endDate: new Date(Date.now() + 7 * 86400000), // Next week
      status: 'active',
      instructions: [
        'Read each question carefully before answering',
        'You can navigate between questions using the navigation buttons',
        'Make sure to submit your exam before the time runs out',
        'Once submitted, you cannot change your answers'
      ],
      settings: {
        shuffleQuestions: false,
        showResults: true,
        allowReview: true,
        negativeMarking: false,
        maxAttempts: 2
      },
      createdBy: adminUser._id,
      assignedTo: students.map(s => ({ user: s._id }))
    });

    const jsExam = await Exam.create({
      title: 'JavaScript Fundamentals',
      description: 'Basic JavaScript concepts including variables, functions, and control structures.',
      subject: 'Programming',
      department: 'JavaScript',
      duration: 60,
      totalMarks: 10,
      passingMarks: 6,
      questions: programmingQuestions.map(q => q._id),
      startDate: new Date(Date.now() + 86400000), // Tomorrow
      endDate: new Date(Date.now() + 8 * 86400000), // Next week + 1 day
      status: 'scheduled',
      instructions: [
        'This exam covers JavaScript fundamentals',
        'You have 60 minutes to complete',
        'Partial marking is not available',
        'Ensure stable internet connection'
      ],
      settings: {
        shuffleQuestions: true,
        showResults: true,
        allowReview: false,
        negativeMarking: true,
        negativeMarkingValue: 1,
        maxAttempts: 1
      },
      createdBy: adminUser._id,
      assignedTo: students.map(s => ({ user: s._id }))
    });

    console.log('✅ Database seeded successfully!');
    console.log('\n📊 Created:');
    console.log(`  - 1 Admin user (admin/admin123)`);
    console.log(`  - 3 Student users`);
    console.log(`  - ${jsQuestions.length + programmingQuestions.length} Questions`);
    console.log(`  - 2 Exams`);
    
    console.log('\n🔑 Login Credentials:');
    console.log('  Admin: admin / admin123');
    console.log('  Student: student / student123');
    console.log('  Student: alice / alice123');
    console.log('  Student: bob / bob123');

    process.exit(0);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };

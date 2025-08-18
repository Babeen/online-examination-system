const mongoose = require('mongoose');
const Exam = require('./models/Exam');
const User = require('./models/User');
const Question = require('./models/Question');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/online_exam_system', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Sample exam data
const sampleExams = [
  {
    title: 'Database Management Systems',
    description: 'Comprehensive exam covering SQL, NoSQL, and database design principles including normalization, indexing, and query optimization.',
    subject: 'Computer Science',
    department: 'BCA (Bachelor of Computer Applications)',
    duration: 120,
    totalMarks: 100,
    passingMarks: 40,
    startDate: new Date('2024-08-15T10:00:00Z'),
    endDate: new Date('2024-08-15T12:00:00Z'),
    status: 'scheduled',
    instructions: [
      'Read all questions carefully before answering',
      'Manage your time effectively',
      'All questions are mandatory',
      'No negative marking for this exam'
    ],
    settings: {
      shuffleQuestions: true,
      showResults: true,
      allowReview: false,
      negativeMarking: false,
      negativeMarkingValue: 0
    }
  },
  {
    title: 'Web Development Fundamentals',
    description: 'HTML5, CSS3, JavaScript ES6+, responsive web design, and modern web development practices.',
    subject: 'Web Development',
    department: 'BIT (Bachelor of Information Technology)',
    duration: 90,
    totalMarks: 80,
    passingMarks: 32,
    startDate: new Date('2024-08-20T14:00:00Z'),
    endDate: new Date('2024-08-20T15:30:00Z'),
    status: 'scheduled',
    instructions: [
      'Code snippets should be written clearly',
      'Practical examples are encouraged',
      'Pay attention to syntax and best practices'
    ],
    settings: {
      shuffleQuestions: false,
      showResults: true,
      allowReview: true,
      negativeMarking: false,
      negativeMarkingValue: 0
    }
  },
  {
    title: 'Data Structures and Algorithms',
    description: 'Arrays, linked lists, trees, graphs, sorting algorithms, and time complexity analysis.',
    subject: 'Computer Science',
    department: 'CSIT (Computer Science and Information Technology)',
    duration: 150,
    totalMarks: 120,
    passingMarks: 48,
    startDate: new Date('2024-08-10T09:00:00Z'),
    endDate: new Date('2024-08-10T11:30:00Z'),
    status: 'completed',
    instructions: [
      'Draw diagrams where necessary',
      'Explain algorithm complexity',
      'Show step-by-step solutions for algorithms'
    ],
    settings: {
      shuffleQuestions: true,
      showResults: true,
      allowReview: true,
      negativeMarking: true,
      negativeMarkingValue: 0.25
    }
  },
  {
    title: 'Object Oriented Programming',
    description: 'Classes, objects, inheritance, polymorphism, encapsulation, and design patterns in Java.',
    subject: 'Programming',
    department: 'BCA (Bachelor of Computer Applications)',
    duration: 100,
    totalMarks: 75,
    passingMarks: 30,
    startDate: new Date('2024-08-25T11:00:00Z'),
    endDate: new Date('2024-08-25T12:40:00Z'),
    status: 'scheduled',
    instructions: [
      'Code should be properly commented',
      'Follow Java naming conventions',
      'Explain OOP concepts clearly'
    ],
    settings: {
      shuffleQuestions: true,
      showResults: false,
      allowReview: false,
      negativeMarking: false,
      negativeMarkingValue: 0
    }
  },
  {
    title: 'Network Security Fundamentals',
    description: 'Cryptography, network protocols, security threats, firewalls, and security best practices.',
    subject: 'Cybersecurity',
    department: 'BIT (Bachelor of Information Technology)',
    duration: 80,
    totalMarks: 60,
    passingMarks: 24,
    startDate: new Date(),
    endDate: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
    status: 'active',
    instructions: [
      'Focus on practical security scenarios',
      'Provide real-world examples',
      'Explain security mechanisms clearly'
    ],
    settings: {
      shuffleQuestions: true,
      showResults: true,
      allowReview: true,
      negativeMarking: true,
      negativeMarkingValue: 0.5
    }
  },
  {
    title: 'Mobile Application Development',
    description: 'Android development using Java/Kotlin, UI/UX design, and mobile app lifecycle.',
    subject: 'Mobile Development',
    department: 'CSIT (Computer Science and Information Technology)',
    duration: 110,
    totalMarks: 90,
    passingMarks: 36,
    startDate: new Date('2024-09-01T10:00:00Z'),
    endDate: new Date('2024-09-01T11:50:00Z'),
    status: 'draft',
    instructions: [
      'Include screenshots of UI designs',
      'Explain app architecture',
      'Code examples should be complete'
    ],
    settings: {
      shuffleQuestions: false,
      showResults: true,
      allowReview: true,
      negativeMarking: false,
      negativeMarkingValue: 0
    }
  }
];

// Sample questions for the exams
const sampleQuestions = [
  {
    question: 'What is normalization in database design?',
    type: 'multiple-choice',
    options: [
      { text: 'Process of organizing data to reduce redundancy', isCorrect: true },
      { text: 'Process of backing up database', isCorrect: false },
      { text: 'Process of indexing tables', isCorrect: false },
      { text: 'Process of creating views', isCorrect: false }
    ],
    points: 5,
    difficulty: 'medium',
    subject: 'Computer Science',
    department: 'BCA (Bachelor of Computer Applications)',
    topic: 'Database Design',
    explanation: 'Normalization is the process of organizing data in a database to reduce redundancy and improve data integrity.',
    tags: ['database', 'normalization', 'design']
  },
  {
    question: 'Explain the box model in CSS.',
    type: 'short-answer',
    correctAnswer: 'The CSS box model describes how elements are structured with content, padding, border, and margin areas.',
    points: 8,
    difficulty: 'easy',
    subject: 'Web Development',
    department: 'BIT (Bachelor of Information Technology)',
    topic: 'CSS Fundamentals',
    explanation: 'The box model is fundamental to CSS layout and includes content, padding, border, and margin.',
    tags: ['css', 'box-model', 'layout']
  },
  {
    question: 'What is the time complexity of binary search?',
    type: 'multiple-choice',
    options: [
      { text: 'O(n)', isCorrect: false },
      { text: 'O(log n)', isCorrect: true },
      { text: 'O(n²)', isCorrect: false },
      { text: 'O(1)', isCorrect: false }
    ],
    points: 6,
    difficulty: 'medium',
    subject: 'Computer Science',
    department: 'CSIT (Computer Science and Information Technology)',
    topic: 'Algorithm Analysis',
    explanation: 'Binary search has O(log n) time complexity because it eliminates half the search space in each iteration.',
    tags: ['algorithms', 'complexity', 'search']
  },
  {
    question: 'What is polymorphism in OOP?',
    type: 'essay',
    correctAnswer: 'Polymorphism allows objects of different classes to be treated as objects of a common base class while maintaining their specific behavior.',
    points: 10,
    difficulty: 'hard',
    subject: 'Programming',
    department: 'BCA (Bachelor of Computer Applications)',
    topic: 'OOP Concepts',
    explanation: 'Polymorphism enables a single interface to represent different underlying forms (data types).',
    tags: ['oop', 'polymorphism', 'java']
  },
  {
    question: 'What is encryption?',
    type: 'true-false',
    correctAnswer: 'true',
    points: 4,
    difficulty: 'easy',
    subject: 'Cybersecurity',
    department: 'BIT (Bachelor of Information Technology)',
    topic: 'Cryptography',
    explanation: 'Encryption is the process of converting information into a code to prevent unauthorized access.',
    tags: ['security', 'encryption', 'cryptography']
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('Clearing existing exams and questions...');
    await Exam.deleteMany({});
    await Question.deleteMany({});

    // Find or create an admin user
    let adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      adminUser = new User({
        username: 'admin',
        email: 'admin@oes.com',
        password: 'admin123', // This will be hashed automatically by the pre-save hook
        name: 'System Administrator',
        role: 'admin',
        isActive: true
      });
      await adminUser.save();
      console.log('Created admin user');
    }

    // Create questions first
    console.log('Creating sample questions...');
    const createdQuestions = [];
    
    for (const questionData of sampleQuestions) {
      const question = new Question({
        ...questionData,
        createdBy: adminUser._id,
        isActive: true,
        isDeleted: false
      });
      const savedQuestion = await question.save();
      createdQuestions.push(savedQuestion);
    }

    console.log(`Created ${createdQuestions.length} questions`);

    // Create exams with questions
    console.log('Creating sample exams...');
    const createdExams = [];

    for (let i = 0; i < sampleExams.length; i++) {
      const examData = sampleExams[i];
      
      // Assign questions to exams (distribute questions among exams)
      const examQuestions = createdQuestions.filter((_, index) => 
        index % sampleExams.length === i
      );

      const exam = new Exam({
        ...examData,
        questions: examQuestions.map(q => q._id),
        createdBy: adminUser._id,
        assignedTo: [], // Public exam (no specific assignments)
        isDeleted: false
      });

      // Update status based on dates
      exam.updateStatus();
      
      const savedExam = await exam.save();
      await savedExam.populate('createdBy', 'name username');
      await savedExam.populate('questions');
      
      createdExams.push(savedExam);
    }

    console.log(`Created ${createdExams.length} exams`);

    // Display summary
    console.log('\n=== DATABASE SEEDING COMPLETED ===');
    console.log(`✅ Admin user: ${adminUser.username} (${adminUser.email})`);
    console.log(`✅ Questions created: ${createdQuestions.length}`);
    console.log(`✅ Exams created: ${createdExams.length}`);
    console.log('\nExam Summary:');
    
    createdExams.forEach((exam, index) => {
      console.log(`${index + 1}. ${exam.title}`);
      console.log(`   - Course: ${exam.department}`);
      console.log(`   - Status: ${exam.status}`);
      console.log(`   - Questions: ${exam.questions.length}`);
      console.log(`   - Duration: ${exam.duration} minutes`);
      console.log(`   - Total Marks: ${exam.totalMarks}`);
      console.log('');
    });

    console.log('🎉 Database seeding completed successfully!');
    console.log('You can now log in as admin and see these exams in the management interface.');
    console.log('\nAdmin credentials:');
    console.log('Username: admin');
    console.log('Password: admin123');
    
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    mongoose.connection.close();
    console.log('Database connection closed.');
  }
};

// Run the seeding script
seedDatabase();

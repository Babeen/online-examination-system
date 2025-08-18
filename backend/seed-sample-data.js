const mongoose = require('mongoose');
const User = require('./models/User');
const Question = require('./models/Question');
const Exam = require('./models/Exam');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/online_exam_system', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

const seedSampleData = async () => {
  try {
    console.log('🌱 Starting to seed sample data...');

    // Create admin user
    const admin = await User.create({
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123',
      name: 'System Administrator',
      role: 'admin'
    });

    // Create sample students with different departments
    const students = await User.insertMany([
      {
        username: 'john_bca',
        email: 'john@example.com',
        password: 'password123',
        name: 'John Doe',
        role: 'student',
        profile: {
          studentId: 'BCA001',
          department: 'BCA',
          year: 2,
          semester: 3,
          department: 'Computer Science'
        }
      },
      {
        username: 'jane_bca',
        email: 'jane@example.com',
        password: 'password123',
        name: 'Jane Smith',
        role: 'student',
        profile: {
          studentId: 'BCA002',
          department: 'BCA',
          year: 2,
          semester: 3,
          department: 'Computer Science'
        }
      },
      {
        username: 'alex_bca',
        email: 'alex@example.com',
        password: 'password123',
        name: 'Alex Kumar',
        role: 'student',
        profile: {
          studentId: 'BCA003',
          department: 'BCA',
          year: 4,
          semester: 8,
          department: 'Computer Science'
        }
      },
      {
        username: 'mike_mca',
        email: 'mike@example.com',
        password: 'password123',
        name: 'Mike Johnson',
        role: 'student',
        profile: {
          studentId: 'MCA001',
          department: 'MCA',
          year: 1,
          semester: 2,
          department: 'Computer Science'
        }
      },
      {
        username: 'sara_bba',
        email: 'sara@example.com',
        password: 'password123',
        name: 'Sara Wilson',
        role: 'student',
        profile: {
          studentId: 'BBA001',
          department: 'BBA',
          year: 1,
          semester: 2,
          department: 'Business Administration'
        }
      }
    ]);

    console.log('✅ Users created successfully');

    // Create 10 comprehensive questions for BCA 3rd Semester Web Development
    const bcaQuestions = await Question.insertMany([
      {
        question: 'What does HTML stand for?',
        type: 'multiple-choice',
        options: [
          { text: 'HyperText Markup Language', isCorrect: true },
          { text: 'High Tech Modern Language', isCorrect: false },
          { text: 'Home Tool Markup Language', isCorrect: false },
          { text: 'Hyperlink and Text Markup Language', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Web Development',
        department: 'BCA',
        topic: 'HTML Basics',
        explanation: 'HTML stands for HyperText Markup Language, which is the standard markup language for creating web pages.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which CSS property is used to change the text color of an element?',
        type: 'multiple-choice',
        options: [
          { text: 'text-color', isCorrect: false },
          { text: 'font-color', isCorrect: false },
          { text: 'color', isCorrect: true },
          { text: 'background-color', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Web Development',
        department: 'BCA',
        topic: 'CSS Styling',
        explanation: 'The color property in CSS is used to set the text color of an element.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which of the following is a JavaScript framework?',
        type: 'multiple-choice',
        options: [
          { text: 'HTML', isCorrect: false },
          { text: 'CSS', isCorrect: false },
          { text: 'React', isCorrect: true },
          { text: 'Python', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Web Development',
        department: 'BCA',
        topic: 'JavaScript Frameworks',
        explanation: 'React is a popular JavaScript framework for building user interfaces.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is the correct HTML tag for creating a hyperlink?',
        type: 'multiple-choice',
        options: [
          { text: '<link>', isCorrect: false },
          { text: '<a>', isCorrect: true },
          { text: '<href>', isCorrect: false },
          { text: '<url>', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Web Development',
        department: 'BCA',
        topic: 'HTML Tags',
        explanation: 'The <a> tag is used to create hyperlinks in HTML.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which CSS display property value is used to create a flexible container?',
        type: 'multiple-choice',
        options: [
          { text: 'block', isCorrect: false },
          { text: 'inline', isCorrect: false },
          { text: 'flex', isCorrect: true },
          { text: 'grid', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Web Development',
        department: 'BCA',
        topic: 'CSS Flexbox',
        explanation: 'The display: flex property creates a flexible container for responsive layouts.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What does DOM stand for in JavaScript?',
        type: 'multiple-choice',
        options: [
          { text: 'Document Object Model', isCorrect: true },
          { text: 'Data Object Management', isCorrect: false },
          { text: 'Dynamic Object Method', isCorrect: false },
          { text: 'Document Oriented Model', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Web Development',
        department: 'BCA',
        topic: 'JavaScript DOM',
        explanation: 'DOM stands for Document Object Model, which represents the HTML document as a tree of objects.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which method is used to select an element by its ID in JavaScript?',
        type: 'multiple-choice',
        options: [
          { text: 'getElementByClass()', isCorrect: false },
          { text: 'getElementById()', isCorrect: true },
          { text: 'querySelector()', isCorrect: false },
          { text: 'selectById()', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Web Development',
        department: 'BCA',
        topic: 'JavaScript DOM Methods',
        explanation: 'The getElementById() method is used to select an HTML element by its ID attribute.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is the correct syntax for including an external CSS file?',
        type: 'multiple-choice',
        options: [
          { text: '<css src="style.css">', isCorrect: false },
          { text: '<link rel="stylesheet" href="style.css">', isCorrect: true },
          { text: '<style href="style.css">', isCorrect: false },
          { text: '<include css="style.css">', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Web Development',
        department: 'BCA',
        topic: 'HTML CSS Linking',
        explanation: 'The <link> tag with rel="stylesheet" and href attributes is used to include external CSS files.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which JavaScript event is triggered when a user clicks on an element?',
        type: 'multiple-choice',
        options: [
          { text: 'onmouseover', isCorrect: false },
          { text: 'onchange', isCorrect: false },
          { text: 'onclick', isCorrect: true },
          { text: 'onload', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Web Development',
        department: 'BCA',
        topic: 'JavaScript Events',
        explanation: 'The onclick event is triggered when a user clicks on an HTML element.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is the purpose of the "viewport" meta tag in responsive web design?',
        type: 'multiple-choice',
        options: [
          { text: 'To set the page title', isCorrect: false },
          { text: 'To control the layout on mobile browsers', isCorrect: true },
          { text: 'To include external scripts', isCorrect: false },
          { text: 'To define page keywords', isCorrect: false }
        ],
        points: 1,
        difficulty: 'hard',
        subject: 'Web Development',
        department: 'BCA',
        topic: 'Responsive Design',
        explanation: 'The viewport meta tag controls how the webpage is displayed on mobile devices and is essential for responsive design.',
        createdBy: admin._id,
        isActive: true
      }
    ]);

    // Create 10 comprehensive questions for MCA Advanced Programming
    const mcaQuestions = await Question.insertMany([
      {
        question: 'What is machine learning?',
        type: 'multiple-choice',
        options: [
          { text: 'A type of hardware', isCorrect: false },
          { text: 'A subset of artificial intelligence', isCorrect: true },
          { text: 'A programming language', isCorrect: false },
          { text: 'A database system', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Advanced Programming',
        department: 'MCA',
        topic: 'Introduction to ML',
        explanation: 'Machine learning is a subset of artificial intelligence that focuses on algorithms that can learn from data.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which sorting algorithm has the best average-case time complexity?',
        type: 'multiple-choice',
        options: [
          { text: 'Bubble Sort', isCorrect: false },
          { text: 'Quick Sort', isCorrect: true },
          { text: 'Selection Sort', isCorrect: false },
          { text: 'Insertion Sort', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Advanced Programming',
        department: 'MCA',
        topic: 'Sorting Algorithms',
        explanation: 'Quick Sort has an average-case time complexity of O(n log n), making it one of the most efficient sorting algorithms.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is the time complexity of Merge Sort?',
        type: 'multiple-choice',
        options: [
          { text: 'O(n)', isCorrect: false },
          { text: 'O(n log n)', isCorrect: true },
          { text: 'O(n²)', isCorrect: false },
          { text: 'O(log n)', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Advanced Programming',
        department: 'MCA',
        topic: 'Algorithm Analysis',
        explanation: 'Merge Sort consistently has O(n log n) time complexity in all cases (best, average, and worst).',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which data structure is used to implement a priority queue efficiently?',
        type: 'multiple-choice',
        options: [
          { text: 'Array', isCorrect: false },
          { text: 'Linked List', isCorrect: false },
          { text: 'Binary Heap', isCorrect: true },
          { text: 'Stack', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Advanced Programming',
        department: 'MCA',
        topic: 'Data Structures',
        explanation: 'Binary Heap provides efficient insertion and deletion operations for priority queues with O(log n) complexity.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is dynamic programming?',
        type: 'multiple-choice',
        options: [
          { text: 'A programming language', isCorrect: false },
          { text: 'A method for solving complex problems by breaking them down into simpler subproblems', isCorrect: true },
          { text: 'A type of memory allocation', isCorrect: false },
          { text: 'A database design technique', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Advanced Programming',
        department: 'MCA',
        topic: 'Dynamic Programming',
        explanation: 'Dynamic programming is an algorithmic paradigm that solves complex problems by breaking them down into simpler subproblems and storing the results to avoid redundant calculations.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which tree traversal method visits the root node first?',
        type: 'multiple-choice',
        options: [
          { text: 'Inorder', isCorrect: false },
          { text: 'Preorder', isCorrect: true },
          { text: 'Postorder', isCorrect: false },
          { text: 'Level order', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Advanced Programming',
        department: 'MCA',
        topic: 'Tree Traversal',
        explanation: 'Preorder traversal visits nodes in the order: root, left subtree, right subtree.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is the worst-case time complexity of searching in a balanced Binary Search Tree?',
        type: 'multiple-choice',
        options: [
          { text: 'O(1)', isCorrect: false },
          { text: 'O(log n)', isCorrect: true },
          { text: 'O(n)', isCorrect: false },
          { text: 'O(n log n)', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Advanced Programming',
        department: 'MCA',
        topic: 'Binary Search Trees',
        explanation: 'In a balanced BST, the height is O(log n), so search operations take O(log n) time.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which algorithm is used to find the shortest path between all pairs of vertices?',
        type: 'multiple-choice',
        options: [
          { text: 'Dijkstra\'s Algorithm', isCorrect: false },
          { text: 'Floyd-Warshall Algorithm', isCorrect: true },
          { text: 'Bellman-Ford Algorithm', isCorrect: false },
          { text: 'Kruskal\'s Algorithm', isCorrect: false }
        ],
        points: 1,
        difficulty: 'hard',
        subject: 'Advanced Programming',
        department: 'MCA',
        topic: 'Graph Algorithms',
        explanation: 'Floyd-Warshall Algorithm finds shortest paths between all pairs of vertices in a weighted graph.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is the main advantage of using hash tables?',
        type: 'multiple-choice',
        options: [
          { text: 'Ordered storage', isCorrect: false },
          { text: 'O(1) average-case search time', isCorrect: true },
          { text: 'Memory efficiency', isCorrect: false },
          { text: 'Simple implementation', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Advanced Programming',
        department: 'MCA',
        topic: 'Hash Tables',
        explanation: 'Hash tables provide O(1) average-case time complexity for search, insertion, and deletion operations.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which technique is used to handle collisions in hash tables where each bucket contains a linked list?',
        type: 'multiple-choice',
        options: [
          { text: 'Linear Probing', isCorrect: false },
          { text: 'Quadratic Probing', isCorrect: false },
          { text: 'Separate Chaining', isCorrect: true },
          { text: 'Double Hashing', isCorrect: false }
        ],
        points: 1,
        difficulty: 'hard',
        subject: 'Advanced Programming',
        department: 'MCA',
        topic: 'Hash Collision Resolution',
        explanation: 'Separate Chaining uses linked lists (or other data structures) at each hash table slot to handle collisions.',
        createdBy: admin._id,
        isActive: true
      }
    ]);

    // Create 10 comprehensive questions for BBA Business Fundamentals
    const bbaQuestions = await Question.insertMany([
      {
        question: 'What does ROI stand for in business?',
        type: 'multiple-choice',
        options: [
          { text: 'Return on Investment', isCorrect: true },
          { text: 'Rate of Interest', isCorrect: false },
          { text: 'Risk of Investment', isCorrect: false },
          { text: 'Revenue on Income', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Business Studies',
        department: 'BBA',
        topic: 'Financial Metrics',
        explanation: 'ROI stands for Return on Investment, a performance measure used to evaluate the efficiency of an investment.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which of the following is a marketing mix element?',
        type: 'multiple-choice',
        options: [
          { text: 'Product', isCorrect: true },
          { text: 'Profit', isCorrect: false },
          { text: 'Performance', isCorrect: false },
          { text: 'Partnership', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Business Studies',
        department: 'BBA',
        topic: '4Ps of Marketing',
        explanation: 'Product is one of the 4Ps of marketing mix, along with Price, Place, and Promotion.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is the primary function of management?',
        type: 'multiple-choice',
        options: [
          { text: 'Making profits', isCorrect: false },
          { text: 'Planning, organizing, leading, and controlling', isCorrect: true },
          { text: 'Hiring employees', isCorrect: false },
          { text: 'Selling products', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Business Studies',
        department: 'BBA',
        topic: 'Management Functions',
        explanation: 'The primary functions of management are planning, organizing, leading (directing), and controlling.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which financial statement shows a company\'s financial position at a specific point in time?',
        type: 'multiple-choice',
        options: [
          { text: 'Income Statement', isCorrect: false },
          { text: 'Balance Sheet', isCorrect: true },
          { text: 'Cash Flow Statement', isCorrect: false },
          { text: 'Statement of Retained Earnings', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Business Studies',
        department: 'BBA',
        topic: 'Financial Statements',
        explanation: 'The Balance Sheet shows a company\'s assets, liabilities, and equity at a specific point in time.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What does SWOT analysis stand for?',
        type: 'multiple-choice',
        options: [
          { text: 'Strengths, Weaknesses, Opportunities, Threats', isCorrect: true },
          { text: 'Sales, Work, Operations, Technology', isCorrect: false },
          { text: 'Strategy, Workforce, Objectives, Targets', isCorrect: false },
          { text: 'Systems, Workflows, Organizations, Tasks', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Business Studies',
        department: 'BBA',
        topic: 'Strategic Analysis',
        explanation: 'SWOT analysis is a strategic planning tool that evaluates Strengths, Weaknesses, Opportunities, and Threats.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which leadership style involves making decisions without consulting team members?',
        type: 'multiple-choice',
        options: [
          { text: 'Democratic', isCorrect: false },
          { text: 'Laissez-faire', isCorrect: false },
          { text: 'Autocratic', isCorrect: true },
          { text: 'Transformational', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Business Studies',
        department: 'BBA',
        topic: 'Leadership Styles',
        explanation: 'Autocratic leadership involves making decisions independently without input from team members.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is the break-even point in business?',
        type: 'multiple-choice',
        options: [
          { text: 'When revenue equals total costs', isCorrect: true },
          { text: 'When profit is maximized', isCorrect: false },
          { text: 'When sales volume is highest', isCorrect: false },
          { text: 'When fixed costs are covered', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Business Studies',
        department: 'BBA',
        topic: 'Financial Analysis',
        explanation: 'The break-even point is where total revenue equals total costs, resulting in neither profit nor loss.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which of the following is NOT a characteristic of entrepreneurship?',
        type: 'multiple-choice',
        options: [
          { text: 'Risk-taking', isCorrect: false },
          { text: 'Innovation', isCorrect: false },
          { text: 'Risk aversion', isCorrect: true },
          { text: 'Opportunity recognition', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Business Studies',
        department: 'BBA',
        topic: 'Entrepreneurship',
        explanation: 'Risk aversion is not a characteristic of entrepreneurship; entrepreneurs typically embrace calculated risks.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is market segmentation?',
        type: 'multiple-choice',
        options: [
          { text: 'Dividing the market into distinct groups of consumers', isCorrect: true },
          { text: 'Combining different markets', isCorrect: false },
          { text: 'Setting market prices', isCorrect: false },
          { text: 'Expanding market reach', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Business Studies',
        department: 'BBA',
        topic: 'Marketing Strategy',
        explanation: 'Market segmentation involves dividing a broad market into distinct groups of consumers with similar characteristics or needs.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which organizational structure has the shortest chain of command?',
        type: 'multiple-choice',
        options: [
          { text: 'Tall structure', isCorrect: false },
          { text: 'Flat structure', isCorrect: true },
          { text: 'Matrix structure', isCorrect: false },
          { text: 'Divisional structure', isCorrect: false }
        ],
        points: 1,
        difficulty: 'hard',
        subject: 'Business Studies',
        department: 'BBA',
        topic: 'Organizational Structure',
        explanation: 'A flat organizational structure has fewer hierarchical levels, resulting in a shorter chain of command.',
        createdBy: admin._id,
        isActive: true
      }
    ]);

    // Create 10 questions for BCA 8th Semester Software Engineering
    const bcaSoftwareQuestions = await Question.insertMany([
      {
        question: 'What is the Software Development Life Cycle (SDLC)?',
        type: 'multiple-choice',
        options: [
          { text: 'A systematic process for building software applications', isCorrect: true },
          { text: 'A programming language', isCorrect: false },
          { text: 'A type of database', isCorrect: false },
          { text: 'A hardware component', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Software Engineering',
        department: 'BCA',
        topic: 'SDLC Fundamentals',
        explanation: 'SDLC is a systematic process that defines the steps involved in the development of software applications.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which SDLC model follows a linear sequential approach?',
        type: 'multiple-choice',
        options: [
          { text: 'Agile Model', isCorrect: false },
          { text: 'Waterfall Model', isCorrect: true },
          { text: 'Spiral Model', isCorrect: false },
          { text: 'RAD Model', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Software Engineering',
        department: 'BCA',
        topic: 'SDLC Models',
        explanation: 'The Waterfall model follows a linear sequential approach where each phase must be completed before the next begins.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is the main advantage of the Agile methodology?',
        type: 'multiple-choice',
        options: [
          { text: 'Fixed requirements', isCorrect: false },
          { text: 'Flexibility and adaptability to changes', isCorrect: true },
          { text: 'Longer development cycles', isCorrect: false },
          { text: 'Less customer involvement', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Software Engineering',
        department: 'BCA',
        topic: 'Agile Methodology',
        explanation: 'Agile methodology emphasizes flexibility, customer collaboration, and the ability to adapt to changing requirements.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is a use case in software engineering?',
        type: 'multiple-choice',
        options: [
          { text: 'A testing technique', isCorrect: false },
          { text: 'A description of how a system will be used', isCorrect: true },
          { text: 'A type of database', isCorrect: false },
          { text: 'A programming construct', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Software Engineering',
        department: 'BCA',
        topic: 'Requirements Analysis',
        explanation: 'A use case describes a specific way in which users will interact with the system to achieve a particular goal.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What does UML stand for in software engineering?',
        type: 'multiple-choice',
        options: [
          { text: 'Universal Markup Language', isCorrect: false },
          { text: 'Unified Modeling Language', isCorrect: true },
          { text: 'User Management Logic', isCorrect: false },
          { text: 'Universal Management Language', isCorrect: false }
        ],
        points: 1,
        difficulty: 'easy',
        subject: 'Software Engineering',
        department: 'BCA',
        topic: 'System Modeling',
        explanation: 'UML (Unified Modeling Language) is a standardized modeling language used to visualize software systems.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which testing approach tests individual components in isolation?',
        type: 'multiple-choice',
        options: [
          { text: 'Integration Testing', isCorrect: false },
          { text: 'System Testing', isCorrect: false },
          { text: 'Unit Testing', isCorrect: true },
          { text: 'Acceptance Testing', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Software Engineering',
        department: 'BCA',
        topic: 'Software Testing',
        explanation: 'Unit testing focuses on testing individual components or modules in isolation to verify they work correctly.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is version control in software development?',
        type: 'multiple-choice',
        options: [
          { text: 'A system for managing changes to source code', isCorrect: true },
          { text: 'A type of software license', isCorrect: false },
          { text: 'A programming methodology', isCorrect: false },
          { text: 'A database management system', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Software Engineering',
        department: 'BCA',
        topic: 'Configuration Management',
        explanation: 'Version control systems track and manage changes to source code over time, enabling collaboration and change tracking.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is the primary goal of software maintenance?',
        type: 'multiple-choice',
        options: [
          { text: 'To rewrite the entire codebase', isCorrect: false },
          { text: 'To keep the software operational and up-to-date', isCorrect: true },
          { text: 'To increase the software price', isCorrect: false },
          { text: 'To reduce software functionality', isCorrect: false }
        ],
        points: 1,
        difficulty: 'medium',
        subject: 'Software Engineering',
        department: 'BCA',
        topic: 'Software Maintenance',
        explanation: 'Software maintenance involves modifying and updating software after delivery to keep it operational and improve performance.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'Which design pattern ensures a class has only one instance?',
        type: 'multiple-choice',
        options: [
          { text: 'Factory Pattern', isCorrect: false },
          { text: 'Observer Pattern', isCorrect: false },
          { text: 'Singleton Pattern', isCorrect: true },
          { text: 'Strategy Pattern', isCorrect: false }
        ],
        points: 1,
        difficulty: 'hard',
        subject: 'Software Engineering',
        department: 'BCA',
        topic: 'Design Patterns',
        explanation: 'The Singleton pattern ensures that a class has only one instance and provides a global point of access to it.',
        createdBy: admin._id,
        isActive: true
      },
      {
        question: 'What is code refactoring?',
        type: 'multiple-choice',
        options: [
          { text: 'Adding new features to code', isCorrect: false },
          { text: 'Improving code structure without changing functionality', isCorrect: true },
          { text: 'Removing all code comments', isCorrect: false },
          { text: 'Converting code to a different language', isCorrect: false }
        ],
        points: 1,
        difficulty: 'hard',
        subject: 'Software Engineering',
        department: 'BCA',
        topic: 'Code Quality',
        explanation: 'Refactoring is the process of restructuring existing code without changing its external behavior to improve readability and maintainability.',
        createdBy: admin._id,
        isActive: true
      }
    ]);

    console.log('✅ Questions created successfully');

    // Create sample exams for different courses
    const bcaExam = await Exam.create({
      title: 'BCA Semester 3 - Web Development Exam',
      description: 'Comprehensive exam covering HTML, CSS, and JavaScript fundamentals',
      subject: 'Web Development',
      department: 'BCA',
      duration: 120, // 2 hours
      totalMarks: 50,
      passingMarks: 25,
      questions: bcaQuestions.map(q => q._id),
      startDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      endDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // Day after tomorrow
      status: 'scheduled',
      instructions: [
        'Read all questions carefully before answering',
        'Each question carries equal marks',
        'No negative marking',
        'Time limit: 2 hours'
      ],
      settings: {
        shuffleQuestions: true,
        showResults: true,
        allowReview: true,
        negativeMarking: false,
        maxAttempts: 1
      },
      createdBy: admin._id,
      assignedTo: [] // Public exam for all BCA students
    });

    const mcaExam = await Exam.create({
      title: 'MCA Semester 2 - Advanced Programming Exam',
      description: 'Advanced concepts in algorithms and artificial intelligence',
      subject: 'Advanced Programming',
      department: 'MCA',
      duration: 180, // 3 hours
      totalMarks: 75,
      passingMarks: 45,
      questions: mcaQuestions.map(q => q._id),
      startDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      endDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // Day after tomorrow
      status: 'scheduled',
      instructions: [
        'This is an advanced level examination',
        'Partial marks may be awarded',
        'Time limit: 3 hours',
        'Calculator is not allowed'
      ],
      settings: {
        shuffleQuestions: false,
        showResults: false, // Results will be published later
        allowReview: true,
        negativeMarking: false,
        maxAttempts: 1
      },
      createdBy: admin._id,
      assignedTo: [] // Public exam for all MCA students
    });

    const bbaExam = await Exam.create({
      title: 'BBA Semester 2 - Business Fundamentals',
      description: 'Basic concepts in finance, marketing, and business management',
      subject: 'Business Studies',
      department: 'BBA',
      duration: 90, // 1.5 hours
      totalMarks: 40,
      passingMarks: 20,
      questions: bbaQuestions.map(q => q._id),
      startDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      endDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // Day after tomorrow
      status: 'scheduled',
      instructions: [
        'All questions are mandatory',
        'Write clearly and legibly',
        'Time management is crucial'
      ],
      settings: {
        shuffleQuestions: true,
        showResults: true,
        allowReview: false,
        negativeMarking: false,
        maxAttempts: 2
      },
      createdBy: admin._id,
      assignedTo: [] // Public exam for all BBA students
    });

    const bcaSoftwareExam = await Exam.create({
      title: 'BCA Semester 8 - Software Engineering Final Exam',
      description: 'Comprehensive final exam covering software engineering principles, methodologies, and best practices',
      subject: 'Software Engineering',
      department: 'BCA',
      duration: 150, // 2.5 hours
      totalMarks: 50,
      passingMarks: 30,
      questions: bcaSoftwareQuestions.map(q => q._id),
      startDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      endDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // Day after tomorrow
      status: 'scheduled',
      instructions: [
        'This is a final semester examination',
        'All questions are compulsory',
        'Read questions carefully before answering',
        'Time limit: 2.5 hours',
        'Good luck with your final exam!'
      ],
      settings: {
        shuffleQuestions: true,
        showResults: true,
        allowReview: true,
        negativeMarking: false,
        maxAttempts: 1
      },
      createdBy: admin._id,
      assignedTo: [] // Public exam for all BCA 8th semester students
    });

    console.log('✅ Exams created successfully');

    console.log('\n🎉 Sample data seeded successfully!');
    console.log('\n📚 Created:');
    console.log(`- 1 Admin user (admin/admin123)`);
    console.log(`- 5 Students with different courses (password: password123)`);
    console.log(`  • john_bca & jane_bca (BCA 3rd semester)`);
    console.log(`  • alex_bca (BCA 8th semester)`);
    console.log(`  • mike_mca (MCA course)`);
    console.log(`  • sara_bba (BBA course)`);
    console.log(`- ${bcaQuestions.length + mcaQuestions.length + bbaQuestions.length + bcaSoftwareQuestions.length} Questions across different courses and subjects`);
    console.log(`  • ${bcaQuestions.length} BCA Web Development questions`);
    console.log(`  • ${bcaSoftwareQuestions.length} BCA Software Engineering questions`);
    console.log(`  • ${mcaQuestions.length} MCA Advanced Programming questions`);
    console.log(`  • ${bbaQuestions.length} BBA Business Studies questions`);
    console.log(`- 4 Exams across different courses and semesters`);
    console.log(`  • BCA Semester 3 - Web Development`);
    console.log(`  • BCA Semester 8 - Software Engineering`);
    console.log(`  • MCA Semester 2 - Advanced Programming`);
    console.log(`  • BBA Semester 2 - Business Fundamentals`);
    
    console.log('\n🔍 Course Filtering Test:');
    console.log('- BCA students will only see BCA exams and questions (both semesters)');
    console.log('- MCA students will only see MCA exams and questions');
    console.log('- BBA students will only see BBA exams and questions');
    console.log('\n✨ All exams have comprehensive 10-question sets with detailed explanations!');
    
  } catch (error) {
    console.error('❌ Error seeding data:', error);
  }
};

const runSeed = async () => {
  await connectDB();
  
  // Clear existing data
  console.log('🧹 Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Question.deleteMany({}),
    Exam.deleteMany({})
  ]);
  
  await seedSampleData();
  
  mongoose.connection.close();
  console.log('\n✅ Database connection closed');
  process.exit(0);
};

// Run the seed script
if (require.main === module) {
  runSeed();
}

module.exports = { seedSampleData };

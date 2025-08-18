const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./models/User');

// Connect to database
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

// Create test users
const createTestUsers = async () => {
  try {
    console.log('Creating test users...');

    // Clear existing users
    await User.deleteMany({});
    console.log('Cleared existing users');

    // Create test student user
    const testStudent = await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
      role: 'student',
      profile: {
        department: 'Computer Science',
        year: 2,
        studentId: 'STU001',
        course: 'Engineering'
      }
    });

    console.log('Created test student:', {
      username: testStudent.username,
      email: testStudent.email,
      role: testStudent.role,
      id: testStudent._id
    });

    // Create test admin user
    const testAdmin = await User.create({
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123',
      name: 'Administrator',
      role: 'admin'
    });

    console.log('Created test admin:', {
      username: testAdmin.username,
      email: testAdmin.email,
      role: testAdmin.role,
      id: testAdmin._id
    });

    console.log('\n✅ Test users created successfully!');
    console.log('\nYou can now test login with:');
    console.log('Student: testuser / password123');
    console.log('Admin: admin / admin123');

  } catch (error) {
    console.error('Error creating test users:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run the script
const main = async () => {
  await connectDB();
  await createTestUsers();
};

main();

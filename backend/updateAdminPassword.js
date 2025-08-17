const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function updateAdminPassword() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/online_exam_system');
    console.log('✅ Connected to MongoDB');
    
    // Find the admin user
    const adminUser = await User.findOne({ username: 'admin', role: 'admin' });
    
    if (adminUser) {
      console.log('🔍 Found admin user:', adminUser.username);
      console.log('📧 Email:', adminUser.email);
      
      // Update password to 'password'
      adminUser.password = 'password';
      await adminUser.save(); // This will trigger the pre-save hook to hash the password
      
      console.log('✅ Admin password updated successfully!');
      console.log('');
      console.log('🔑 Updated Login Credentials:');
      console.log('   Username: admin');
      console.log('   Password: password');
      console.log('');
      console.log('You can now login to the admin panel with these credentials.');
      
    } else {
      console.log('❌ Admin user not found');
      
      // Let's create one if it doesn't exist
      console.log('Creating new admin user...');
      const newAdmin = new User({
        username: 'admin',
        email: 'admin@oes.com',
        password: 'password',
        name: 'System Administrator',
        role: 'admin',
        isActive: true
      });
      
      await newAdmin.save();
      console.log('✅ New admin user created successfully!');
      console.log('');
      console.log('🔑 New Login Credentials:');
      console.log('   Username: admin');
      console.log('   Password: password');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    mongoose.connection.close();
    console.log('🔌 Database connection closed.');
  }
}

updateAdminPassword();

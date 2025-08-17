const mongoose = require('mongoose');
require('dotenv').config();

// Import User model
const User = require('./models/User');

const listAdminUsers = async () => {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/online-exam-system');
    console.log('Connected to MongoDB');

    // Find all admin users
    const adminUsers = await User.find({ role: 'admin' });
    
    console.log(`Found ${adminUsers.length} admin user(s):`);
    console.log('='.repeat(60));
    
    adminUsers.forEach((user, index) => {
      console.log(`${index + 1}. Admin User:`);
      console.log(`   ID: ${user._id}`);
      console.log(`   Username: ${user.username}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Active: ${user.isActive}`);
      console.log(`   Created: ${user.createdAt}`);
      console.log(`   Last Login: ${user.lastLogin || 'Never'}`);
      console.log('-'.repeat(40));
    });

    // Also check for any users that might have admin credentials
    const potentialAdmins = await User.find({
      $or: [
        { username: 'admin' },
        { email: { $regex: /admin/i } },
        { role: 'admin' }
      ]
    });

    console.log(`\nAll users with admin-related data (${potentialAdmins.length}):`);
    console.log('='.repeat(60));
    
    potentialAdmins.forEach((user, index) => {
      console.log(`${index + 1}. ${user.username} (${user.email}) - Role: ${user.role} - Active: ${user.isActive}`);
    });

  } catch (error) {
    console.error('❌ Error listing admin users:', error);
  } finally {
    mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
};

// Run the script
listAdminUsers();

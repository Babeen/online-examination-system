const jwt = require('jsonwebtoken');
require('dotenv').config();

// Create a proper JWT token for admin
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';

function generateAdminToken() {
  // This should match the actual admin user ID from the database
  const adminId = 'admin-001'; // Replace with actual admin ID if different
  
  const token = jwt.sign(
    { id: adminId },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  
  return token;
}

// Test token verification
function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('Token is valid:', decoded);
    return decoded;
  } catch (error) {
    console.error('Token verification failed:', error.message);
    return null;
  }
}

// Generate and test a token
console.log('JWT_SECRET:', JWT_SECRET ? 'Set' : 'Not set');
console.log('='.repeat(50));

const adminToken = generateAdminToken();
console.log('Generated admin token:');
console.log(adminToken);
console.log('='.repeat(50));

const verification = verifyToken(adminToken);
if (verification) {
  console.log('✅ Token is valid and can be used for authentication');
} else {
  console.log('❌ Token verification failed');
}

console.log('='.repeat(50));
console.log('SOLUTION:');
console.log('1. Either create a proper admin user in the database');
console.log('2. Or modify the Login.js to generate a proper JWT token');
console.log('3. Or modify the backend to accept a demo admin token');

module.exports = { generateAdminToken, verifyToken };

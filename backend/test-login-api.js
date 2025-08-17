const fetch = require('node-fetch'); // You might need to install this

const testLoginAPI = async () => {
  try {
    console.log('Testing login API endpoint...');
    console.log('URL: http://localhost:5000/api/auth/login');
    
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'admin',
        password: 'password'
      })
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers.raw());
    
    const data = await response.json();
    console.log('Response data:', JSON.stringify(data, null, 2));
    
    if (response.ok && data.success) {
      console.log('✅ Login API is working correctly');
      console.log('✅ Token received:', data.data.token ? 'YES' : 'NO');
      if (data.data.token) {
        console.log('Token preview:', data.data.token.substring(0, 30) + '...');
      }
    } else {
      console.log('❌ Login API failed');
    }

  } catch (error) {
    console.error('❌ Error testing login API:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 Make sure the backend server is running on http://localhost:5000');
    }
  }
};

// For Node.js environments that support top-level await
if (typeof fetch !== 'undefined') {
  testLoginAPI();
} else {
  console.log('This script requires node-fetch. Install it with: npm install node-fetch');
  console.log('Or test manually in browser console:');
  console.log(`
fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'admin', password: 'password' })
})
.then(r => r.json())
.then(data => console.log(data))
.catch(err => console.error(err));
  `);
}

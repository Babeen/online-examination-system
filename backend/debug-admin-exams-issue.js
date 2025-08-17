const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const API_BASE_URL = 'http://localhost:5000/api';

async function debugAdminExamsIssue() {
  console.log('🔍 Debugging Admin Exams Issue...\n');

  // Step 1: Test health endpoint
  console.log('1. Testing health endpoint...');
  try {
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check successful:', healthData);
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    return;
  }

  // Step 2: Try to login as admin to get a token
  console.log('\n2. Attempting admin login...');
  let authToken;
  try {
    const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin',
        password: 'password' // Actual admin password from create script
      })
    });

    const loginData = await loginResponse.json();
    console.log('Login response status:', loginResponse.status);
    console.log('Login response data:', loginData);

    if (loginData.success && loginData.data && loginData.data.token) {
      authToken = loginData.data.token;
      console.log('✅ Admin login successful, token obtained');
    } else {
      console.log('❌ Admin login failed or no token received');
      
      // Try alternative login credentials
      console.log('\n   Trying alternative credentials...');
      const altLoginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'admin@example.com',
          password: 'password'
        })
      });
      
      const altLoginData = await altLoginResponse.json();
      console.log('Alternative login response:', altLoginData);
      
      if (altLoginData.success && altLoginData.data && altLoginData.data.token) {
        authToken = altLoginData.data.token;
        console.log('✅ Alternative admin login successful');
      }
    }
  } catch (error) {
    console.error('❌ Login request failed:', error.message);
  }

  // Step 3: Test exams endpoint with authentication
  if (authToken) {
    console.log('\n3. Testing exams endpoint with authentication...');
    try {
      const examsResponse = await fetch(`${API_BASE_URL}/exams`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        }
      });

      const examsData = await examsResponse.json();
      console.log('Exams response status:', examsResponse.status);
      console.log('Exams response data:', JSON.stringify(examsData, null, 2));

      if (examsData.success) {
        console.log(`✅ Exams API working correctly. Found ${examsData.data.exams.length} exams.`);
        
        if (examsData.data.exams.length > 0) {
          console.log('Sample exam:', JSON.stringify(examsData.data.exams[0], null, 2));
        }
      } else {
        console.log('❌ Exams API returned failure response');
      }
    } catch (error) {
      console.error('❌ Exams API request failed:', error.message);
    }
  } else {
    console.log('\n3. ❌ Cannot test exams endpoint - no valid authentication token');
  }

  // Step 4: Check MongoDB connection (indirect test)
  console.log('\n4. Testing database connectivity (via users endpoint)...');
  if (authToken) {
    try {
      const usersResponse = await fetch(`${API_BASE_URL}/users`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        }
      });

      const usersData = await usersResponse.json();
      console.log('Users response status:', usersResponse.status);
      
      if (usersData.success) {
        console.log('✅ Database connectivity confirmed via users endpoint');
        console.log(`Found ${usersData.data?.users?.length || 0} users in database`);
      } else {
        console.log('❌ Database query failed:', usersData.message);
      }
    } catch (error) {
      console.error('❌ Database connectivity test failed:', error.message);
    }
  }

  console.log('\n🔍 Debug analysis complete!');
}

// Run the debug function
debugAdminExamsIssue().catch(console.error);

const http = require('http');

function testAPI(path, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        console.log(`\n=== ${method} ${path} ===`);
        console.log(`Status: ${res.statusCode}`);
        try {
          const jsonResponse = JSON.parse(body);
          console.log('Response:', JSON.stringify(jsonResponse, null, 2));
        } catch (e) {
          console.log('Raw Response:', body);
        }
        resolve();
      });
    });

    req.on('error', (error) => {
      console.log(`\n=== ${method} ${path} ===`);
      console.log('Error:', error.message);
      resolve(); // Don't reject, continue with other tests
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log('Testing Question Management API Endpoints...\n');
  
  // Test basic questions endpoint
  await testAPI('/api/questions');
  
  // Test questions with filters
  await testAPI('/api/questions?subject=BBA');
  
  // Test exam questions endpoint (using Account exam)
  // First, let's get the exam ID
  await testAPI('/api/exams');
  
  console.log('\n=== Test Complete ===');
}

runTests().catch(console.error);

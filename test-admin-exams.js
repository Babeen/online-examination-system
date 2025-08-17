#!/usr/bin/env node

// Test script for admin exams page functionality
const fetch = require('node-fetch'); // You might need to install: npm install node-fetch

const API_BASE = 'http://localhost:5000/api';

async function testAdminExamsAPI() {
  console.log('🔍 Testing Admin Exams API...\n');

  try {
    // Test 1: Check if backend is running
    console.log('1. Testing backend health...');
    const healthResponse = await fetch(`${API_BASE}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Backend is running:', healthData.message);

    // Test 2: Try to get exams without authentication (should fail)
    console.log('\n2. Testing authentication requirement...');
    try {
      const examsResponse = await fetch(`${API_BASE}/exams`);
      if (examsResponse.status === 401) {
        console.log('✅ Authentication properly required');
      } else {
        console.log('⚠️  Authentication may have issues');
      }
    } catch (error) {
      console.log('❌ Connection error:', error.message);
    }

    // Test 3: Test admin login
    console.log('\n3. Testing admin login...');
    const loginResponse = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'admin',
        password: 'password'
      })
    });

    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      console.log('✅ Admin login successful');

      // Test 4: Get exams with authentication
      console.log('\n4. Testing authenticated exams request...');
      const authExamsResponse = await fetch(`${API_BASE}/exams`, {
        headers: {
          'Authorization': `Bearer ${loginData.data.token}`
        }
      });

      if (authExamsResponse.ok) {
        const examsData = await authExamsResponse.json();
        console.log('✅ Exams API working:', examsData.data.exams.length, 'exams found');
        
        // Test data structure
        if (examsData.data.exams.length > 0) {
          const firstExam = examsData.data.exams[0];
          console.log('\n📋 Sample exam structure:');
          console.log('- ID:', firstExam._id);
          console.log('- Title:', firstExam.title);
          console.log('- Department:', firstExam.department);
          console.log('- Duration:', firstExam.duration);
          console.log('- Start Date:', firstExam.startDate);
          console.log('- End Date:', firstExam.endDate);
        }
      } else {
        console.log('❌ Authenticated exams request failed:', authExamsResponse.status);
      }
    } else {
      const loginError = await loginResponse.json();
      console.log('❌ Admin login failed:', loginError.message);
    }

    console.log('\n🎉 Test completed!');

  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
}

// Run the test
if (require.main === module) {
  testAdminExamsAPI();
}

module.exports = testAdminExamsAPI;

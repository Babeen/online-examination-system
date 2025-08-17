// Debug script to check authentication token
const API_BASE_URL = 'http://localhost:5000/api';

// Function to get token from localStorage (simulate browser environment)
function getAuthToken() {
  // This would normally be from localStorage in the browser
  // For now, let's check what should be there
  console.log('This script simulates browser localStorage check');
  console.log('In browser, check localStorage.getItem("oes_user")');
  return null; // Placeholder
}

// Function to make API request
async function testApiCall() {
  try {
    const token = getAuthToken();
    
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
      console.log('Token found, adding to headers');
    } else {
      console.log('No token found - this will cause 401 error');
    }
    
    console.log('Making request to:', `${API_BASE_URL}/exams`);
    console.log('Headers:', headers);
    
    const response = await fetch(`${API_BASE_URL}/exams`, {
      method: 'GET',
      headers: headers
    });
    
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      const errorData = await response.json();
      console.log('Error response:', errorData);
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Success response:', data);
    
  } catch (error) {
    console.error('API call failed:', error);
  }
}

// Instructions for user
console.log('='.repeat(50));
console.log('TOKEN DEBUGGING INSTRUCTIONS:');
console.log('='.repeat(50));
console.log('1. Open your browser and go to the frontend application');
console.log('2. Open Developer Tools (F12)');
console.log('3. Go to Console tab');
console.log('4. Run: localStorage.getItem("oes_user")');
console.log('5. If null, you need to login first');
console.log('6. If there\'s data, check if it contains a valid "token" field');
console.log('7. Also check: localStorage.getItem("oes_users")');
console.log('='.repeat(50));

// Export for potential use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { testApiCall, getAuthToken };
}

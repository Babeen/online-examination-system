// Debug Authentication Issue
// This script will help us understand what's happening with the token

console.log('=== Authentication Debug Script ===');

// Check localStorage data
function checkLocalStorage() {
    console.log('\n1. Checking localStorage...');
    
    try {
        const userData = localStorage.getItem('oes_user');
        if (userData) {
            const parsedData = JSON.parse(userData);
            console.log('✓ User data found in localStorage');
            console.log('User ID:', parsedData._id || parsedData.id);
            console.log('Username:', parsedData.username);
            console.log('Role:', parsedData.role);
            console.log('Token present:', parsedData.token ? 'YES' : 'NO');
            if (parsedData.token) {
                console.log('Token starts with:', parsedData.token.substring(0, 20) + '...');
                
                // Try to decode the JWT token (basic check)
                try {
                    const tokenParts = parsedData.token.split('.');
                    if (tokenParts.length === 3) {
                        const payload = JSON.parse(atob(tokenParts[1]));
                        console.log('Token payload:', payload);
                        console.log('Token expires:', new Date(payload.exp * 1000).toLocaleString());
                        
                        // Check if token is expired
                        const now = Date.now() / 1000;
                        if (payload.exp < now) {
                            console.log('❌ TOKEN IS EXPIRED!');
                        } else {
                            console.log('✓ Token is still valid');
                        }
                    }
                } catch (e) {
                    console.log('❌ Could not decode token:', e.message);
                }
            } else {
                console.log('❌ No token found in stored data');
            }
        } else {
            console.log('❌ No user data found in localStorage');
        }
    } catch (error) {
        console.log('❌ Error reading localStorage:', error.message);
    }
}

// Test API call with current stored token
async function testApiCall() {
    console.log('\n2. Testing API call...');
    
    try {
        const userData = localStorage.getItem('oes_user');
        if (!userData) {
            console.log('❌ No user data to test with');
            return;
        }
        
        const parsedData = JSON.parse(userData);
        if (!parsedData.token) {
            console.log('❌ No token to test with');
            return;
        }
        
        console.log('Making API call to /api/users...');
        const response = await fetch('http://localhost:5000/api/users', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${parsedData.token}`
            }
        });
        
        console.log('Response status:', response.status);
        const responseData = await response.json();
        console.log('Response data:', responseData);
        
        if (response.ok) {
            console.log('✓ API call successful');
            console.log('Number of users found:', responseData.data?.users?.length || 0);
        } else {
            console.log('❌ API call failed:', responseData.message);
        }
        
    } catch (error) {
        console.log('❌ Error making API call:', error.message);
    }
}

// Test authentication endpoint
async function testAuthEndpoint() {
    console.log('\n3. Testing auth/me endpoint...');
    
    try {
        const userData = localStorage.getItem('oes_user');
        if (!userData) {
            console.log('❌ No user data to test with');
            return;
        }
        
        const parsedData = JSON.parse(userData);
        if (!parsedData.token) {
            console.log('❌ No token to test with');
            return;
        }
        
        const response = await fetch('http://localhost:5000/api/auth/me', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${parsedData.token}`
            }
        });
        
        console.log('Auth/me response status:', response.status);
        const responseData = await response.json();
        console.log('Auth/me response data:', responseData);
        
    } catch (error) {
        console.log('❌ Error testing auth endpoint:', error.message);
    }
}

// Run all checks
async function runDebug() {
    checkLocalStorage();
    await testApiCall();
    await testAuthEndpoint();
    
    console.log('\n=== Debug Complete ===');
    console.log('If you see issues above, the most common solutions are:');
    console.log('1. Token has expired - try logging in again');
    console.log('2. User role is not "admin" - check user permissions');
    console.log('3. Backend server is not running or has issues');
    console.log('4. localStorage data is corrupted - clear it and login again');
}

// Export for manual execution
window.debugAuth = runDebug;

// Auto-run when script loads
runDebug();

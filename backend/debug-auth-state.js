// Debug script to check authentication state
console.log('='.repeat(60));
console.log('AUTHENTICATION DEBUG SCRIPT');
console.log('='.repeat(60));

console.log('\n1. BROWSER INSTRUCTIONS:');
console.log('   Open browser console and paste this code:');
console.log('');

const debugScript = `
console.log('=== AUTHENTICATION DEBUG ===');

// Check if user data exists in localStorage
const userData = localStorage.getItem('oes_user');
console.log('1. Raw localStorage data:', userData);

if (userData) {
    try {
        const parsed = JSON.parse(userData);
        console.log('2. Parsed user data:', parsed);
        console.log('3. User ID:', parsed.id || 'NOT FOUND');
        console.log('4. Username:', parsed.username || 'NOT FOUND');
        console.log('5. Role:', parsed.role || 'NOT FOUND');
        console.log('6. Token exists:', parsed.token ? 'YES' : 'NO');
        
        if (parsed.token) {
            console.log('7. Token preview:', parsed.token.substring(0, 20) + '...');
            console.log('8. Token length:', parsed.token.length);
            
            // Check if token looks like a JWT (has 3 parts separated by dots)
            const tokenParts = parsed.token.split('.');
            console.log('9. Token parts count (should be 3 for JWT):', tokenParts.length);
            
            if (tokenParts.length === 3) {
                console.log('✅ Token appears to be a valid JWT format');
                
                // Try to decode the payload (without verification)
                try {
                    const payload = JSON.parse(atob(tokenParts[1]));
                    console.log('10. Token payload:', payload);
                    console.log('11. Token expiry:', new Date(payload.exp * 1000));
                    console.log('12. Token expired?', Date.now() > payload.exp * 1000 ? 'YES' : 'NO');
                } catch (e) {
                    console.log('10. Could not decode token payload:', e.message);
                }
            } else {
                console.log('❌ Token does not appear to be a valid JWT format');
            }
        }
        
    } catch (error) {
        console.log('2. Error parsing user data:', error.message);
    }
} else {
    console.log('2. No user data found - user is not logged in');
    console.log('');
    console.log('SOLUTION: You need to log in first!');
}

console.log('');
console.log('=== END DEBUG ===');
`;

console.log(debugScript);

console.log('\n2. If you see no token or invalid token:');
console.log('   - Clear localStorage: localStorage.clear()');
console.log('   - Refresh page: location.reload()');
console.log('   - Try logging in again with admin/password');

console.log('\n3. If login seems to work but token is still missing:');
console.log('   - Check Network tab in DevTools during login');
console.log('   - Look for the /api/auth/login request');
console.log('   - Check if the response contains user data and token');

console.log('\n4. Login credentials:');
console.log('   Username: admin');
console.log('   Password: password');
console.log('   Role: Administrator');

console.log('\n' + '='.repeat(60));

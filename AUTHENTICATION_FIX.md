# Authentication Error Fix: "Invalid token"

## Problem Description
The frontend application was showing "Invalid token" errors when trying to access protected API endpoints like `/api/exams`. This was happening in the browser console:

```
API request failed for /exams: Error: Invalid token.
ManageExams.js:79 Error loading exams: Error: Invalid token.
Failed to load resource: the server responded with a status of 401 (Unauthorized)
```

## Root Cause Analysis

### 1. Frontend Issue (Login.js)
The main issue was in `oes/src/components/Auth/Login.js`. For admin login, the code was creating a **demo token** instead of calling the proper authentication API:

```javascript
// PROBLEMATIC CODE (before fix):
if (formData.role === 'admin') {
  // This was creating a fake token instead of calling the API
  const adminData = {
    // ...
    token: 'demo-admin-token',  // <- This is not a valid JWT token!
    // ...
  };
  localStorage.setItem('oes_user', JSON.stringify(adminData));
  // ...
}
```

### 2. Backend Validation
The backend middleware in `backend/middleware/auth.js` expects a valid JWT token:

```javascript
const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

The demo token `'demo-admin-token'` is not a valid JWT token, so `jwt.verify()` throws an "Invalid token" error.

### 3. Missing Admin User
There was no admin user in the database, so even if the authentication flow was fixed, there would be no user to authenticate against.

## Solution Implemented

### Step 1: Create Admin User in Database
Created and ran `backend/create-admin-user.js` to add an admin user:

```bash
cd backend
node create-admin-user.js
```

This created:
- **Username:** admin
- **Password:** password  
- **Email:** admin@example.com
- **Role:** admin

### Step 2: Fix Frontend Authentication Flow
Modified `oes/src/components/Auth/Login.js` to remove the demo token logic and use the proper API authentication for all users:

**Before:**
```javascript
if (formData.role === 'admin') {
  // Demo token logic (WRONG)
}
// For students, try to authenticate with the backend API
```

**After:**
```javascript
// Authenticate with the backend API for all users (students and admins)
const response = await apiService.login(credentials);
```

### Step 3: Verification
Created debug tools to verify the fix:
- `backend/fix-admin-auth.js` - Generates and validates JWT tokens
- `debug-token.js` - Debugging instructions for localStorage inspection

## How to Test the Fix

### 1. Admin Login Test
1. Open the frontend application
2. Select "Administrator" role
3. Use credentials:
   - **Username:** admin
   - **Password:** password
4. Should now login successfully and redirect to admin dashboard
5. ManageExams page should load without "Invalid token" errors

### 2. Token Verification (Optional)
In browser console, check the stored token:
```javascript
// Should show valid user data with proper JWT token
JSON.parse(localStorage.getItem('oes_user'))
```

### 3. API Call Test
After logging in as admin, the ManageExams component should successfully call:
```
GET http://localhost:5000/api/exams
```
Without getting 401 Unauthorized errors.

## Technical Details

### JWT Token Structure
Valid tokens now follow this structure:
```javascript
{
  id: "user_id_from_database",
  iat: 1754748546,     // issued at timestamp
  exp: 1755353346      // expiration timestamp
}
```

### Authentication Flow
1. User submits login form
2. Frontend calls `apiService.login(credentials)`
3. Backend validates credentials against database
4. Backend generates JWT token using `jwt.sign()`
5. Frontend stores user data + token in localStorage
6. Subsequent API calls include token in Authorization header
7. Backend middleware validates token with `jwt.verify()`

### Files Modified
- `oes/src/components/Auth/Login.js` - Removed demo token logic
- `backend/create-admin-user.js` - Added admin user to database

### Files Created
- `AUTHENTICATION_FIX.md` - This documentation
- `backend/fix-admin-auth.js` - Token verification utility
- `debug-token.js` - Debugging helper

## Credentials for Testing

### Admin User
- **Username:** admin
- **Password:** password
- **Role:** admin

### Demo Students (if any exist in your database)
Check with your backend team or database for student user credentials.

## Security Notes

1. The admin password "password" is for development only
2. In production, use strong passwords and proper user management
3. Consider implementing password reset functionality
4. JWT tokens expire after 7 days (configurable in backend)
5. Always use HTTPS in production for token security

## Troubleshooting

### Still getting "Invalid token" errors?
1. Clear localStorage: `localStorage.clear()`
2. Ensure backend server is running on http://localhost:5000
3. Check MongoDB connection in backend
4. Verify JWT_SECRET is set in backend/.env
5. Check browser console for detailed error messages

### Admin user not working?
1. Verify admin user exists: `node backend/create-admin-user.js`
2. Check database connection
3. Ensure admin user is active (`isActive: true`)

### API calls still failing?
1. Check CORS configuration in backend
2. Verify API endpoints are protected with `protect` middleware
3. Check network tab in browser DevTools for request/response details

# Troubleshooting Guide

## Issue: Login/Registration Failing

### Step 1: Check if Backend Server is Running

Open a terminal and run:
```bash
cd server
npm run dev
```

You should see:
- ✅ Connected to MongoDB
- 🚀 Server running on http://localhost:3000

If you see MongoDB connection errors, check:
1. MongoDB Atlas Network Access - allow your IP (or 0.0.0.0/0 for testing)
2. MongoDB Atlas Database Access - user has read/write permissions
3. Connection string in `server/.env` is correct

### Step 2: Test Backend Connection

In a new terminal, run:
```bash
cd server
node test-connection.js
```

This will test:
- Health endpoint
- Login with demo credentials
- Registration

### Step 3: Check Browser Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. Try to login/register
4. Look for error messages

Common errors:
- `Cannot connect to server` - Backend not running
- `Network Error` - CORS issue or backend not accessible
- `401 Unauthorized` - Wrong credentials
- `400 Bad Request` - Validation error

### Step 4: Check Network Tab

1. Open browser DevTools (F12)
2. Go to Network tab
3. Try to login/register
4. Check the request:
   - Status code (should be 200 or 201)
   - Request URL (should be http://localhost:3000/api/auth/login)
   - Response body (shows actual error message)

### Step 5: Verify .env File

Check `server/.env` exists and has:
```env
PORT=3000
MONGODB_URI=mongodb+srv://vinaykumarcs24:1234@vinay.sgi7jw4.mongodb.net/care-connect?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:8080
```

### Step 6: Clear Browser Cache

1. Clear localStorage: Open DevTools > Application > Local Storage > Clear
2. Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)

### Common Fixes

**Backend not starting:**
- Check if port 3000 is already in use
- Verify MongoDB connection string
- Check Node.js version (should be v18+)

**MongoDB connection fails:**
- Verify IP is whitelisted in MongoDB Atlas
- Check username/password in connection string
- Ensure database name is correct

**CORS errors:**
- Verify FRONTEND_URL in .env matches your frontend URL
- Check server.js CORS configuration

**Login fails but credentials are correct:**
- Run seed script again: `cd server && npm run seed`
- Check MongoDB to see if users exist
- Verify password hashing is working


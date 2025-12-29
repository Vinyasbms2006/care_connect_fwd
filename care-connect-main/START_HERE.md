# 🚨 START HERE - Fix Login Issues

## The Problem
You're seeing "Login failed" because **the backend server is not running**.

## The Solution

### You need TWO terminals running:

#### Terminal 1 - Backend Server
```bash
cd server
npm run dev
```

**MUST see these messages:**
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:3000
```

**If you see MongoDB errors:**
1. Check `server/.env` file exists
2. Verify MongoDB Atlas connection string
3. Check MongoDB Atlas Network Access (whitelist IP)

#### Terminal 2 - Frontend
```bash
npm run dev
```

**MUST see:**
```
VITE ready in XXX ms
➜  Local:   http://localhost:8080/
```

## Then Test

1. Open http://localhost:8080/auth
2. Login with:
   - Email: `patient@demo.com`
   - Password: `demo123`
   - Role: Patient

## Still Not Working?

### Check 1: Is backend running?
Look at Terminal 1 - do you see "Server running on http://localhost:3000"?

### Check 2: Browser Console
Press F12 → Console tab → Look for error messages

### Check 3: Network Tab
Press F12 → Network tab → Try login → Check if request to `localhost:3000` fails

### Check 4: Test Backend
```bash
cd server
node test-connection.js
```

This will tell you exactly what's wrong.

## Quick Diagnostic

Run this command to see if backend is accessible:
```bash
cd server
node -e "import('http').then(m => m.get('http://localhost:3000/api/health', r => {let d='';r.on('data',c=>d+=c);r.on('end',()=>console.log('✅ Backend is running:',d))}).on('error',e=>console.log('❌ Backend not running:',e.message)))"
```

If you see "❌ Backend not running" → Start the backend server first!


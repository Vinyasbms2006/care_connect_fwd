# Quick Start - Fix Login/Registration Issues

## ⚠️ IMPORTANT: Backend Must Be Running!

The frontend cannot work without the backend server running.

## Step-by-Step Fix:

### 1. Start Backend Server (Terminal 1)

```bash
cd server
npm run dev
```

**Wait until you see:**
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:3000
```

**If you see MongoDB errors:**
- Check MongoDB Atlas Network Access (whitelist your IP or use 0.0.0.0/0)
- Verify connection string in `server/.env`

### 2. Start Frontend (Terminal 2 - NEW TERMINAL)

```bash
npm run dev
```

**Wait until you see:**
```
VITE ready in XXX ms
➜  Local:   http://localhost:8080/
```

### 3. Test Login

1. Go to http://localhost:8080/auth
2. Use demo credentials:
   - Email: `patient@demo.com`
   - Password: `demo123`
   - Role: Patient
3. Click "Sign In"

### 4. If Still Failing

**Check browser console (F12):**
- Look for error messages
- Check Network tab for failed requests

**Common Issues:**
- ❌ "Cannot connect to server" → Backend not running
- ❌ "Network Error" → Backend not accessible
- ❌ "401 Unauthorized" → Wrong credentials (run `cd server && npm run seed`)

## Test Backend Manually

Run this to test if backend is working:
```bash
cd server
node test-connection.js
```

This will test:
- ✅ Server health
- ✅ Login with demo credentials  
- ✅ Registration

## Still Having Issues?

1. **Check both terminals are running** (backend + frontend)
2. **Check browser console** for detailed error messages
3. **Verify MongoDB connection** in backend terminal
4. **Clear browser cache** and localStorage


# How to Start the Server

## If Port 3000 is Already in Use

### Option 1: Kill the Port (Recommended)
```bash
cd server
npm run kill-port
npm run dev
```

### Option 2: Use the Batch Script (Windows)
```bash
cd server
start-server.bat
```

### Option 3: Manual Kill
1. Find the process:
   ```bash
   netstat -ano | findstr :3000
   ```
2. Kill it:
   ```bash
   taskkill /PID <PID_NUMBER> /F
   ```
3. Start server:
   ```bash
   npm run dev
   ```

## Normal Start

If port 3000 is free:
```bash
cd server
npm run dev
```

## Verify Server is Running

You should see:
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:3000
```

## Test the Server

Open browser or run:
```bash
cd server
node test-connection.js
```


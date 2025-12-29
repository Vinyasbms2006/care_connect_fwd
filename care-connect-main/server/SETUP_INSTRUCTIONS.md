# Quick Setup Instructions

## Step 1: Create .env file

Create a file named `.env` in the `server/` directory with this content:

```env
PORT=3000
MONGODB_URI=mongodb+srv://vinaykumarcs24:1234@vinay.sgi7jw4.mongodb.net/care-connect?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:8080
```

## Step 2: Run seed script

```bash
cd server
npm run seed
```

This will create/update the demo users:
- patient@demo.com / demo123
- doctor@demo.com / demo123
- doctor2@demo.com / demo123

## Step 3: Start the server

```bash
cd server
npm run dev
```

## Step 4: Start frontend (in new terminal)

```bash
npm run dev
```

## Step 5: Test

1. Go to http://localhost:8080/auth
2. Login with demo credentials or create a new account
3. Everything should work now!


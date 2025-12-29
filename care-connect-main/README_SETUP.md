# Care Connect - Complete Setup Guide

This guide will help you set up and run the complete Care Connect HMS application with both frontend and backend.

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MongoDB (local installation or MongoDB Atlas account)

## Quick Start

### 1. Install Frontend Dependencies

```bash
npm install
```

### 2. Set Up Backend

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Create `server/.env` file:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/care-connect
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:8080
```

**For MongoDB Atlas (Cloud):**
- Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
- Create a free cluster
- Get your connection string and update `MONGODB_URI`

### 4. Start MongoDB

**Local MongoDB:**
- Make sure MongoDB service is running
- On Windows: MongoDB should start automatically
- On Mac/Linux: `brew services start mongodb-community` or `sudo systemctl start mongod`

**MongoDB Atlas:**
- No local setup needed, just use your connection string

### 5. Start Backend Server

```bash
cd server
npm run dev
```

Backend will run on `http://localhost:3000`

### 6. Start Frontend (in a new terminal)

```bash
# From project root
npm run dev
```

Frontend will run on `http://localhost:8080`

## Testing the Application

### 1. Register a New Account

1. Go to `http://localhost:8080/auth`
2. Select "Patient" or "Doctor"
3. Click "Create Account"
4. Fill in the form and submit

### 2. Login

1. Go to `http://localhost:8080/auth`
2. Select your role
3. Enter email and password
4. Click "Sign In"

### 3. Book an Appointment (Patient)

1. Login as a patient
2. Click "Book Appointment" button
3. Select a doctor, date, and time
4. Submit the form

### 4. View Schedule (Doctor)

1. Login as a doctor
2. View today's schedule on the dashboard
3. See patient appointments

## Features Implemented

✅ **Authentication**
- User registration (Patient & Doctor)
- Secure login with JWT
- Password hashing with bcrypt
- Protected routes

✅ **Appointments**
- Book appointments (Patient)
- View patient appointments
- View doctor schedule
- Doctor availability checking

✅ **Dashboards**
- Dynamic data loading
- Real-time appointment lists
- Statistics and metrics

✅ **UI/UX**
- Modern, responsive design
- Loading states
- Error handling
- Toast notifications

## Project Structure

```
care-connect-main/
├── server/                 # Backend API
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── middleware/        # Auth middleware
│   └── server.js          # Main server file
├── src/                   # Frontend React app
│   ├── components/       # React components
│   ├── pages/            # Page components
│   ├── contexts/         # React contexts (Auth)
│   ├── lib/              # Utilities & API client
│   └── types/            # TypeScript types
└── package.json          # Frontend dependencies
```

## Troubleshooting

### Backend won't start
- Check if MongoDB is running
- Verify `.env` file exists in `server/` directory
- Check if port 3000 is available

### Frontend can't connect to backend
- Ensure backend is running on port 3000
- Check CORS settings in `server/server.js`
- Verify `VITE_API_URL` environment variable (or default)

### Authentication errors
- Clear browser localStorage
- Check JWT_SECRET in backend `.env`
- Verify token is being stored correctly

### MongoDB connection errors
- Verify MongoDB is running (local) or connection string is correct (Atlas)
- Check network/firewall settings
- Ensure MongoDB URI format is correct

## Next Steps

The core functionality is now working! You can extend the application with:

- Patient records/EHR management
- Prescription management
- Lab results
- Telemedicine/video calls
- Notifications system
- File uploads
- Advanced search and filtering

## Support

For issues or questions, check:
- Backend logs in terminal
- Browser console for frontend errors
- Network tab in browser DevTools


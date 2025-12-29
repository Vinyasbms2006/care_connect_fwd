# Care Connect Backend API

Backend server for the Care Connect Hospital Management System (HMS).

## Tech Stack

- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **JWT** for authentication
- **bcryptjs** for password hashing

## Setup Instructions

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Environment Variables

Create a `.env` file in the `server` directory:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/care-connect
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:8080
```

**Important:** Change `JWT_SECRET` to a strong, random string in production!

### 3. Start MongoDB

Make sure MongoDB is running on your system. If you don't have MongoDB installed:

**Option A: Local MongoDB**
- Install MongoDB from [mongodb.com](https://www.mongodb.com/try/download/community)
- Start MongoDB service

**Option B: MongoDB Atlas (Cloud)**
- Create a free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
- Create a cluster and get your connection string
- Update `MONGODB_URI` in `.env` with your Atlas connection string

### 4. Run the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user (patient or doctor)
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (requires authentication)

### Appointments

- `POST /api/appointments` - Create a new appointment (patient only)
- `GET /api/appointments/patient/:id` - Get patient's appointments
- `GET /api/appointments/doctor/:id` - Get doctor's schedule
- `GET /api/appointments/doctors` - Get list of all doctors

### Patients

- `GET /api/patients/:id/records` - Get patient's EHR records

## Database Models

### User
- email (unique)
- password (hashed)
- name
- role (patient | doctor)
- avatar (optional)
- specialty (optional, for doctors)

### Appointment
- patient (reference to User)
- doctor (reference to User)
- date
- time
- type (In-Person | Video Call)
- status (scheduled | completed | cancelled | in-progress)
- notes

## Testing the API

You can test the API using tools like Postman or curl:

**Register a patient:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@test.com",
    "password": "password123",
    "name": "John Doe",
    "role": "patient"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@test.com",
    "password": "password123",
    "role": "patient"
  }'
```

## Frontend Integration

The frontend is configured to connect to the backend API. Make sure:

1. Backend is running on `http://localhost:3000`
2. Frontend environment variable `VITE_API_URL` is set (or defaults to `http://localhost:3000/api`)
3. CORS is properly configured (already set in server.js)

## Security Notes

- Passwords are hashed using bcrypt before storage
- JWT tokens expire after 7 days
- All protected routes require valid JWT token
- Role-based access control is implemented


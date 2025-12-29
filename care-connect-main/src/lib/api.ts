import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration and network errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log error for debugging
    console.error('API Error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      url: error.config?.url
    });

    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/auth';
    }
    
    // Handle network errors
    if (!error.response) {
      if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
        error.message = 'Cannot connect to server. Make sure the backend is running on http://localhost:3000';
      } else {
        error.message = error.message || 'Network error. Please check your connection.';
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (email: string, password: string, name: string, role: 'patient' | 'doctor') => {
    const response = await api.post('/auth/register', { email, password, name, role });
    return response.data;
  },
  
  login: async (email: string, password: string, role?: 'patient' | 'doctor') => {
    const response = await api.post('/auth/login', { email, password, role });
    return response.data;
  },
  
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
  
  updateProfile: async (data: { name?: string; email?: string; phone?: string; specialty?: string; mrn?: string; avatar?: string }) => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },
};

// Appointments API
export const appointmentsAPI = {
  create: async (doctorId: string, date: string, time: string, type?: string, notes?: string) => {
    const response = await api.post('/appointments', { doctorId, date, time, type, notes });
    return response.data;
  },
  
  getPatientAppointments: async (patientId: string) => {
    const response = await api.get(`/appointments/patient/${patientId}`);
    return response.data;
  },
  
  getDoctorSchedule: async (doctorId: string, date?: string) => {
    const params = date ? { date } : {};
    const response = await api.get(`/appointments/doctor/${doctorId}`, { params });
    return response.data;
  },
  
  getDoctors: async () => {
    const response = await api.get('/appointments/doctors');
    return response.data;
  },
  
  cancelAppointment: async (appointmentId: string) => {
    const response = await api.patch(`/appointments/${appointmentId}/cancel`);
    return response.data;
  },
};

// Patients API
export const patientsAPI = {
  getRecords: async (patientId: string) => {
    const response = await api.get(`/patients/${patientId}/records`);
    return response.data;
  },
};

export default api;


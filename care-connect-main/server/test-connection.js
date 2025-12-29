// Test script to verify backend connection
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

async function testConnection() {
  console.log('Testing backend connection...\n');
  
  // Test 1: Health check
  try {
    const healthResponse = await axios.get(`${API_URL}/health`);
    console.log('✅ Health check:', healthResponse.data);
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    console.error('   Make sure the backend server is running: cd server && npm run dev');
    return;
  }
  
  // Test 2: Try to login with demo credentials
  try {
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'patient@demo.com',
      password: 'demo123',
      role: 'patient'
    });
    console.log('✅ Login test successful:', loginResponse.data.message);
  } catch (error) {
    console.error('❌ Login test failed:', error.response?.data?.message || error.message);
  }
  
  // Test 3: Try to register a test user
  try {
    const registerResponse = await axios.post(`${API_URL}/auth/register`, {
      email: `test${Date.now()}@test.com`,
      password: 'test123',
      name: 'Test User',
      role: 'patient'
    });
    console.log('✅ Registration test successful:', registerResponse.data.message);
  } catch (error) {
    console.error('❌ Registration test failed:', error.response?.data?.message || error.message);
  }
}

testConnection();


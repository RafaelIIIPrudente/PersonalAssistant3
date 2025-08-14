import axios from 'axios';

// Configure the base URL for API requests
// In development, this will point to your local server
// In production, update this to your deployed backend URL
const BASE_URL = 'http://localhost:5000'; // Change this to your server URL

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// API request helper
export const apiRequest = async (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', url: string, data?: any) => {
  try {
    const response = await apiClient.request({
      method,
      url,
      data,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.message || error.message);
    }
    throw error;
  }
};
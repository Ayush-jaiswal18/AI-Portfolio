import axios from 'axios'

const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export const apiClient = axios.create({
  baseURL: apiUrl,
  timeout: 35_000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

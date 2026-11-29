import axios from 'axios'
import { auth } from './firebase'

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })

// Setiap request membawa Firebase ID token milik user yang login
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser
  if (user) config.headers.Authorization = `Bearer ${await user.getIdToken()}`
  return config
})

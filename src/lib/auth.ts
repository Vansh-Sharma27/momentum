// Authentication API functions

import { getToken } from './storage'
import type { User } from './storage'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export interface LoginResponse {
  user: User
  token: string
}

export interface SignupResponse {
  user: User
  token: string
}

// Create authenticated request headers
function getAuthHeaders(): HeadersInit {
  const token = getToken()
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  return headers
}

// Login with email and password
export async function login(email: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Login failed' }))
    throw new Error(error.message || 'Login failed')
  }

  return response.json()
}

// Sign up with name, email, and password
export async function signup(
  name: string,
  email: string,
  password: string
): Promise<SignupResponse> {
  const response = await fetch(`${API_BASE}/api/auth/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, email, password }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Signup failed' }))
    throw new Error(error.message || 'Signup failed')
  }

  return response.json()
}

// Logout current user
export async function logout(): Promise<void> {
  const response = await fetch(`${API_BASE}/api/auth/logout`, {
    method: 'POST',
    headers: getAuthHeaders(),
  })

  if (!response.ok) {
    throw new Error('Logout failed')
  }
}

// Get current authenticated user
export async function getCurrentUser(): Promise<User> {
  const response = await fetch(`${API_BASE}/api/auth/me`, {
    method: 'GET',
    headers: getAuthHeaders(),
  })

  if (!response.ok) {
    throw new Error('Failed to get current user')
  }

  return response.json()
}

// Request password reset
export async function forgotPassword(email: string): Promise<void> {
  const response = await fetch(`${API_BASE}/api/auth/forgot-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Password reset failed' }))
    throw new Error(error.message || 'Password reset failed')
  }
}

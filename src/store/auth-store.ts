// Authentication state management

import { create } from 'zustand'
import * as authApi from '../lib/auth'
import * as storage from '../lib/storage'
import type { User } from '../lib/storage'

export type AuthModalView = 'login' | 'signup' | 'forgot-password'

interface AuthState {
  // State
  isAuthenticated: boolean
  user: User | null
  token: string | null
  authModalOpen: boolean
  authModalView: AuthModalView
  authLoading: boolean
  authError: string | null
  
  // Modal actions
  openAuthModal: (view?: AuthModalView) => void
  closeAuthModal: () => void
  setAuthModalView: (view: AuthModalView) => void
  setAuthError: (error: string | null) => void
  
  // Auth actions
  login: (email: string, password: string) => Promise<void>
  signup: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  checkAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  // Initial state
  isAuthenticated: false,
  user: null,
  token: null,
  authModalOpen: false,
  authModalView: 'login',
  authLoading: false,
  authError: null,
  
  // Modal actions
  openAuthModal: (view = 'login') => {
    set({ authModalOpen: true, authModalView: view, authError: null })
  },
  
  closeAuthModal: () => {
    set({ authModalOpen: false, authError: null })
  },
  
  setAuthModalView: (view) => {
    set({ authModalView: view, authError: null })
  },
  
  setAuthError: (error) => {
    set({ authError: error })
  },
  
  // Login action
  login: async (email, password) => {
    set({ authLoading: true, authError: null })
    
    try {
      // Demo mode support
      if (email === 'demo@demo.com') {
        const demoUser: User = {
          id: 'demo',
          name: 'Demo User',
          email: 'demo@demo.com',
          avatar: '🌱'
        }
        storage.setUser(demoUser)
        storage.setToken('demo-token')
        set({
          isAuthenticated: true,
          user: demoUser,
          token: 'demo-token',
          authLoading: false,
          authModalOpen: false,
        })
        return
      }
      
      const response = await authApi.login(email, password)
      
      // Store token and user
      storage.setToken(response.token)
      storage.setUser(response.user)
      
      set({
        isAuthenticated: true,
        user: response.user,
        token: response.token,
        authLoading: false,
        authModalOpen: false,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed'
      set({ authLoading: false, authError: message })
      throw error
    }
  },
  
  // Signup action
  signup: async (name, email, password) => {
    set({ authLoading: true, authError: null })
    
    try {
      const response = await authApi.signup(name, email, password)
      
      // Store token and user
      storage.setToken(response.token)
      storage.setUser(response.user)
      
      set({
        isAuthenticated: true,
        user: response.user,
        token: response.token,
        authLoading: false,
        authModalOpen: false,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Signup failed'
      set({ authLoading: false, authError: message })
      throw error
    }
  },
  
  // Logout action
  logout: () => {
    const { token } = get()
    
    // Call logout API if not demo mode
    if (token && token !== 'demo-token') {
      authApi.logout().catch(console.error)
    }
    
    // Clear storage
    storage.clearAuthData()
    
    set({
      isAuthenticated: false,
      user: null,
      token: null,
    })
  },
  
  // Check authentication status on app load
  checkAuth: async () => {
    const token = storage.getToken()
    const user = storage.getUser()
    
    if (!token || !user) {
      set({ isAuthenticated: false, user: null, token: null })
      return
    }
    
    // Demo mode
    if (token === 'demo-token') {
      set({ isAuthenticated: true, user, token })
      return
    }
    
    // Verify token with backend
    try {
      const currentUser = await authApi.getCurrentUser()
      storage.setUser(currentUser)
      set({ isAuthenticated: true, user: currentUser, token })
    } catch (error) {
      // Token invalid, clear auth
      storage.clearAuthData()
      set({ isAuthenticated: false, user: null, token: null })
    }
  },
}))

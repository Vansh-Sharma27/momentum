// Token and user data persistence utilities

const TOKEN_KEY = 'momentum_auth_token'
const USER_KEY = 'momentum_user'

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

// Token management
export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch (error) {
    console.error('Failed to get token:', error)
    return null
  }
}

export function setToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch (error) {
    console.error('Failed to set token:', error)
  }
}

export function removeToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch (error) {
    console.error('Failed to remove token:', error)
  }
}

// User data management
export function getUser(): User | null {
  try {
    const userStr = localStorage.getItem(USER_KEY)
    return userStr ? JSON.parse(userStr) : null
  } catch (error) {
    console.error('Failed to get user:', error)
    return null
  }
}

export function setUser(user: User): void {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch (error) {
    console.error('Failed to set user:', error)
  }
}

export function removeUser(): void {
  try {
    localStorage.removeItem(USER_KEY)
  } catch (error) {
    console.error('Failed to remove user:', error)
  }
}

// Clear all auth data
export function clearAuthData(): void {
  removeToken()
  removeUser()
}

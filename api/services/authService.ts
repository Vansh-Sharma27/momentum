import { supabaseAdmin } from '../config/supabase.js'
import { AppError } from '../middleware/errorHandler.js'

export interface AuthUser {
  id: string
  name: string
  email: string
  avatar: string
}

export interface AuthResponse {
  user: AuthUser
  token: string
}

/**
 * Sign up a new user
 */
export async function signUp(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  // Create user in Supabase Auth
  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // Auto-confirm for demo
    user_metadata: { name },
  })

  if (authError) {
    if (authError.message.includes('already')) {
      throw new AppError('Email already registered', 409, 'EMAIL_EXISTS')
    }
    throw new AppError(authError.message, 400, 'SIGNUP_FAILED')
  }

  if (!authData.user) {
    throw new AppError('Failed to create user', 500, 'SIGNUP_FAILED')
  }

  // Get or create a session token
  const { data: signInData, error: signInError } =
    await supabaseAdmin.auth.signInWithPassword({
      email,
      password,
    })

  if (signInError || !signInData.session) {
    // User created but session failed - still return success
    // User can log in manually
    console.error('Session creation failed after signup:', signInError)
  }

  // Fetch the profile
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', authData.user.id)
    .single()

  return {
    user: {
      id: authData.user.id,
      name: profile?.name || name,
      email: authData.user.email!,
      avatar: profile?.avatar || '🌱',
    },
    token: signInData?.session?.access_token || '',
  }
}

/**
 * Log in an existing user
 */
export async function logIn(
  email: string,
  password: string
): Promise<AuthResponse> {
  const { data, error } = await supabaseAdmin.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    if (error.message.includes('Invalid')) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS')
    }
    throw new AppError(error.message, 401, 'LOGIN_FAILED')
  }

  if (!data.user || !data.session) {
    throw new AppError('Login failed', 401, 'LOGIN_FAILED')
  }

  // Fetch the profile
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single()

  return {
    user: {
      id: data.user.id,
      name: profile?.name || data.user.email!.split('@')[0],
      email: data.user.email!,
      avatar: profile?.avatar || '🌱',
    },
    token: data.session.access_token,
  }
}

/**
 * Log out a user (invalidate session)
 */
export async function logOut(token: string): Promise<void> {
  const { error } = await supabaseAdmin.auth.admin.signOut(token)
  if (error) {
    // Log but don't throw - logout should always succeed from client perspective
    console.error('Logout error:', error)
  }
}

/**
 * Get current user from token
 */
export async function getCurrentUser(userId: string): Promise<AuthUser> {
  const { data: profile, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error || !profile) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND')
  }

  // Get email from auth
  const { data: authUser } = await supabaseAdmin.auth.admin.getUserById(userId)

  return {
    id: profile.id,
    name: profile.name,
    email: authUser.user?.email || '',
    avatar: profile.avatar,
  }
}

/**
 * Request password reset
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await supabaseAdmin.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.FRONTEND_URL}/reset-password`,
  })

  if (error) {
    // Don't reveal if email exists or not for security
    console.error('Password reset error:', error)
  }
  // Always return success to prevent email enumeration
}

/**
 * Change password for authenticated user
 */
export async function changePassword(
  userId: string,
  _currentPassword: string,
  newPassword: string
): Promise<void> {
  const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
    password: newPassword,
  })

  if (error) {
    throw new AppError('Failed to change password', 400, 'PASSWORD_CHANGE_FAILED')
  }
}

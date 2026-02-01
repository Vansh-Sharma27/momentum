import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { env } from './env.js'

// Admin client with service role key (for server-side operations)
export const supabaseAdmin: SupabaseClient = createClient(
  env.SUPABASE_URL,
  env.SUPABASE_SERVICE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
)

// Create a client for a specific user's JWT token
export function createSupabaseClient(accessToken?: string): SupabaseClient {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
    },
  })
}

// Database types
export interface DbHabit {
  id: string
  user_id: string
  name: string
  icon: string
  category: string
  base_sp: number
  difficulty: number
  flow_id: string | null
  is_active: boolean
  created_at: string
}

export interface DbCompletion {
  id: string
  habit_id: string
  user_id: string
  date: string
  status: 'done' | 'light' | 'skipped'
  sp_earned: number
  skip_reason: string | null
  notes: string | null
  created_at: string
}

export interface DbUserStats {
  user_id: string
  total_sp: number
  momentum: number
  level: number
  current_chain: number
  longest_chain: number
  updated_at: string
}

export interface DbProfile {
  id: string
  name: string
  avatar: string
  created_at: string
}

export interface DbAchievement {
  id: string
  name: string
  description: string
  icon: string
  requirement: number
  category: 'streak' | 'completion' | 'milestone' | 'special'
}

export interface DbUserAchievement {
  user_id: string
  achievement_id: string
  unlocked_at: string | null
  progress: number
}

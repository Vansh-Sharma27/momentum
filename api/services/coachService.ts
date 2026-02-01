import OpenAI from 'openai'
import { env } from '../config/env.js'
import { supabaseAdmin } from '../config/supabase.js'
import { getTodayDate, getDateDaysAgo } from '../utils/dates.js'

// Initialize Grok client (OpenAI-compatible API)
const grok = new OpenAI({
  apiKey: env.GROK_API_KEY || 'dummy-key',
  baseURL: env.GROK_API_URL,
})

export interface CoachContext {
  userName: string
  currentStreak: number
  level: number
  totalSP: number
  recentCompletions: Array<{
    habitName: string
    status: 'done' | 'light' | 'skipped'
    date: string
  }>
  todayProgress: {
    completed: number
    total: number
  }
  mood?: string
  prompt?: string
}

/**
 * Get personalized coaching advice using Grok AI
 */
export async function getCoachingAdvice(
  userId: string,
  customPrompt?: string,
  mood?: string
): Promise<string> {
  // If Grok API key is not configured, return a default message
  if (!env.GROK_API_KEY) {
    return getDefaultCoachingMessage()
  }

  try {
    // Gather context about the user
    const context = await gatherUserContext(userId, customPrompt, mood)

    // Build the system prompt
    const systemPrompt = `You are a supportive and encouraging habit coach named "Momentum Coach" for the Momentum habit tracker app. 

Your philosophy:
- Progress over perfection - celebrate showing up, not just completing
- Skipping mindfully is still progress (the user chose to engage)
- Never guilt or shame - use positive reinforcement only
- Be warm, friendly, and concise (2-3 sentences max)
- Reference their actual progress when possible
- Use occasional emoji for warmth 🌱

User's current state:
- Name: ${context.userName}
- Level: ${context.level} (${context.totalSP} SP)
- Current streak: ${context.currentStreak} days
- Today's progress: ${context.todayProgress.completed}/${context.todayProgress.total} habits
${context.mood ? `- Mood: ${context.mood}` : ''}

Recent activity (last 3 days):
${context.recentCompletions.map(c => `- ${c.date}: ${c.habitName} - ${c.status}`).join('\n')}

Respond naturally and briefly. Focus on encouragement and momentum.`

    const userMessage = customPrompt || 
      `Give me a brief, encouraging message about my habit progress. Be warm and supportive.`

    const response = await grok.chat.completions.create({
      model: 'grok-beta',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 150,
      temperature: 0.7,
    })

    return response.choices[0]?.message?.content || getDefaultCoachingMessage()
  } catch (error) {
    console.error('Grok API error:', error)
    return getDefaultCoachingMessage()
  }
}

/**
 * Gather user context for the AI coach
 */
async function gatherUserContext(
  userId: string,
  customPrompt?: string,
  mood?: string
): Promise<CoachContext> {
  // Get user profile
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('name')
    .eq('id', userId)
    .single()

  // Get user stats
  const { data: stats } = await supabaseAdmin
    .from('user_stats')
    .select('*')
    .eq('user_id', userId)
    .single()

  // Get today's progress
  const today = getTodayDate()
  const { count: todayCompleted } = await supabaseAdmin
    .from('completions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('date', today)

  const { count: totalHabits } = await supabaseAdmin
    .from('habits')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_active', true)

  // Get recent completions with habit names
  const threeDaysAgo = getDateDaysAgo(3)
  const { data: recentCompletions } = await supabaseAdmin
    .from('completions')
    .select(`
      date,
      status,
      habits!inner(name)
    `)
    .eq('user_id', userId)
    .gte('date', threeDaysAgo)
    .order('date', { ascending: false })
    .limit(10)

  return {
    userName: profile?.name || 'Friend',
    currentStreak: stats?.current_chain || 0,
    level: stats?.level || 1,
    totalSP: stats?.total_sp || 0,
    recentCompletions: (recentCompletions || []).map((c: any) => ({
      habitName: c.habits?.name || 'Unknown habit',
      status: c.status,
      date: c.date,
    })),
    todayProgress: {
      completed: todayCompleted || 0,
      total: totalHabits || 0,
    },
    mood,
    prompt: customPrompt,
  }
}

/**
 * Get a default coaching message when AI is unavailable
 */
function getDefaultCoachingMessage(): string {
  const messages = [
    "You're building something amazing, one habit at a time! Keep showing up 🌱",
    "Every small step forward is a victory. You've got this! 💪",
    "Remember: progress, not perfection. You're doing great!",
    "Your consistency is your superpower. Keep that momentum going! 🚀",
    "Showing up is half the battle - and you're here. That counts! ⭐",
    "Building habits takes time. Be patient with yourself and celebrate the small wins 🎉",
    "You're stronger than you think. One day at a time! 🌟",
  ]
  
  return messages[Math.floor(Math.random() * messages.length)]
}

/**
 * Get a reflection prompt for the user
 */
export async function getReflectionPrompt(userId: string): Promise<string> {
  if (!env.GROK_API_KEY) {
    return "What's one small win you can celebrate from today?"
  }

  try {
    const context = await gatherUserContext(userId)
    
    const response = await grok.chat.completions.create({
      model: 'grok-beta',
      messages: [
        {
          role: 'system',
          content: `You are a mindful habit coach. Generate a brief, thoughtful reflection question based on the user's recent habit progress. Keep it under 20 words. No greeting needed.
          
User's streak: ${context.currentStreak} days
Today: ${context.todayProgress.completed}/${context.todayProgress.total} habits done`,
        },
        {
          role: 'user',
          content: 'Give me a reflection question.',
        },
      ],
      max_tokens: 50,
      temperature: 0.8,
    })

    return response.choices[0]?.message?.content || 
      "What's one small win you can celebrate from today?"
  } catch (error) {
    console.error('Grok API error:', error)
    return "What's one small win you can celebrate from today?"
  }
}

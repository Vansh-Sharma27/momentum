interface EnvConfig {
  PORT: number
  NODE_ENV: string
  SUPABASE_URL: string
  SUPABASE_ANON_KEY: string
  SUPABASE_SERVICE_KEY: string
  GROK_API_KEY: string
  GROK_API_URL: string
  FRONTEND_URL: string
}

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value
}

export const env: EnvConfig = {
  PORT: parseInt(process.env.PORT || '3001', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  SUPABASE_URL: getEnvVar('SUPABASE_URL'),
  SUPABASE_ANON_KEY: getEnvVar('SUPABASE_ANON_KEY'),
  SUPABASE_SERVICE_KEY: getEnvVar('SUPABASE_SERVICE_KEY'),
  GROK_API_KEY: getEnvVar('GROK_API_KEY', ''),
  GROK_API_URL: getEnvVar('GROK_API_URL', 'https://api.x.ai/v1'),
  FRONTEND_URL: getEnvVar('FRONTEND_URL', '*'),
}

export function validateEnv(): void {
  const required = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_KEY']
  const missing = required.filter((key) => !process.env[key])
  
  if (missing.length > 0) {
    console.error('Missing required environment variables:', missing.join(', '))
    throw new Error('Missing required environment variables')
  }
}

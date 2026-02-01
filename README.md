# Momentum - Habit Tracker with AI Coaching

A modern, gamified habit tracking application with AI-powered coaching, built with React, Vite, Express, and Supabase.

## Features

- **Gamified Habit Tracking**: Earn SP (Soul Points), level up, and maintain streaks
- **Three Completion Types**: Done (full SP), Light (partial SP), Skip (minimal SP)
- **AI Coach**: Personalized encouragement powered by Grok AI
- **Calendar View**: Visual history of your habit journey
- **Achievements**: Unlock badges as you progress
- **Profile & Stats**: Track lifetime statistics and export data

## Tech Stack

- **Frontend**: React 19, Vite, TailwindCSS v4, Zustand, React Router
- **Backend**: Express.js (Vercel Serverless Functions)
- **Database**: Supabase (PostgreSQL)
- **AI**: Grok API (X.AI)
- **Deployment**: Vercel

## Quick Start

### Prerequisites

- Node.js 18+
- Supabase account with project set up
- (Optional) Grok API key for AI coaching

### Installation

1. **Clone and install**:
   ```bash
   cd momentum
   npm install
   ```

2. **Configure environment**:
   ```bash
   copy .env.example .env
   # Edit .env with your Supabase credentials
   ```

3. **Set up Supabase database**:
   - Run the SQL schema from `api/scripts/schema.sql` in your Supabase SQL Editor

4. **Start development server**:
   ```bash
   npm run dev
   ```

5. Open http://localhost:5173 in your browser

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start frontend and API in development mode |
| `npm run dev:ui` | Start only frontend |
| `npm run dev:api` | Start only API |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Project Structure

```
momentum/
├── api/                    # Backend (Vercel Serverless)
│   ├── config/            # Environment & database config
│   ├── middleware/        # Auth & error handling
│   ├── routes/            # API endpoints
│   ├── services/          # Business logic
│   ├── utils/             # Helpers
│   └── index.ts           # Express entry point
├── src/                   # Frontend (React)
│   ├── components/        # UI components
│   ├── lib/               # API client
│   ├── pages/             # Page components
│   └── store/             # Zustand stores
├── public/                # Static assets
├── vercel.json            # Vercel config
└── vite.config.ts         # Vite config
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/auth/signup` | POST | Register new user |
| `/api/auth/login` | POST | User login |
| `/api/auth/me` | GET | Get current user |
| `/api/habits` | GET/POST | List/create habits |
| `/api/habits/:id` | PUT/DELETE | Update/delete habit |
| `/api/completions` | GET/POST | List/record completions |
| `/api/stats` | GET | Get user stats |
| `/api/stats/week` | GET | Get weekly stats |
| `/api/calendar/:year/:month` | GET | Get month data |
| `/api/user/profile` | GET/PUT | Get/update profile |
| `/api/user/achievements` | GET | Get achievements |
| `/api/coach/prompt` | POST | Get AI coaching |

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed Vercel deployment instructions.

### Quick Deploy

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy!

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `SUPABASE_SERVICE_KEY` | Yes | Supabase service role key |
| `GROK_API_KEY` | No | X.AI Grok API key |
| `FRONTEND_URL` | Yes | Deployed app URL |

## License

MIT

# Momentum - Vercel Deployment Guide

This guide provides step-by-step instructions to deploy Momentum to Vercel with Supabase as the backend database.

## Prerequisites

Before deploying, ensure you have:

1. **Vercel Account** - Sign up at [vercel.com](https://vercel.com)
2. **Supabase Project** - Already set up (as mentioned)
3. **GitHub Account** - For repository hosting (recommended)
4. **Node.js 18+** - For local development

## Project Structure

```
momentum/
├── api/                    # Vercel Serverless Functions (Backend)
│   ├── config/            # Environment & Supabase config
│   ├── middleware/        # Auth & error handling
│   ├── routes/            # API route handlers
│   ├── services/          # Business logic
│   ├── utils/             # Helper utilities
│   └── index.ts           # Express app entry point
├── src/                   # React Frontend
│   ├── components/        # UI components
│   ├── lib/               # API client & utilities
│   ├── pages/             # Page components
│   └── store/             # Zustand state management
├── public/                # Static assets
├── vercel.json            # Vercel configuration
├── package.json           # Dependencies
└── vite.config.ts         # Vite configuration
```

## Deployment Steps

### Step 1: Prepare Your Repository

1. **Initialize Git** (if not already):
   ```bash
   cd momentum
   git init
   ```

2. **Create a `.env` file** from the example:
   ```bash
   copy .env.example .env
   ```

3. **Fill in your environment variables** in `.env`:
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_KEY=your-service-role-key
   GROK_API_KEY=your-grok-api-key  # Optional, for AI coaching
   ```

4. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Initial commit: Momentum habit tracker"
   git remote add origin https://github.com/YOUR_USERNAME/momentum.git
   git push -u origin main
   ```

### Step 2: Deploy to Vercel

#### Option A: Using Vercel Dashboard (Recommended)

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click "Import Project"
3. Select your GitHub repository
4. Vercel will auto-detect the framework (Vite)
5. Configure environment variables:
   - Click "Environment Variables"
   - Add each variable from your `.env` file:
     - `SUPABASE_URL`
     - `SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_KEY`
     - `GROK_API_KEY` (optional)
     - `FRONTEND_URL` - Set this to your Vercel URL after first deploy
6. Click "Deploy"

#### Option B: Using Vercel CLI

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   cd momentum
   vercel
   ```

4. **Add environment variables**:
   ```bash
   vercel env add SUPABASE_URL
   vercel env add SUPABASE_ANON_KEY
   vercel env add SUPABASE_SERVICE_KEY
   vercel env add GROK_API_KEY
   vercel env add FRONTEND_URL
   ```

5. **Redeploy with environment variables**:
   ```bash
   vercel --prod
   ```

### Step 3: Configure Supabase for Production

1. **Update Supabase Auth Settings**:
   - Go to your Supabase Dashboard → Authentication → URL Configuration
   - Add your Vercel URL to "Redirect URLs":
     ```
     https://your-app.vercel.app/**
     ```

2. **Update Row Level Security (RLS)** if needed:
   - Ensure your tables have appropriate RLS policies
   - The schema should already be set up from your Supabase configuration

### Step 4: Post-Deployment Configuration

1. **Update FRONTEND_URL**:
   After your first deployment, update the `FRONTEND_URL` environment variable in Vercel:
   ```
   FRONTEND_URL=https://your-app.vercel.app
   ```

2. **Redeploy** to apply the change:
   - Push a new commit, or
   - Use `vercel --prod` CLI command

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `SUPABASE_URL` | Yes | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Yes | Supabase anon/public key |
| `SUPABASE_SERVICE_KEY` | Yes | Supabase service role key (keep secret!) |
| `GROK_API_KEY` | No | X.AI Grok API key for AI coaching |
| `GROK_API_URL` | No | Grok API endpoint (default: https://api.x.ai/v1) |
| `FRONTEND_URL` | Yes | Your deployed app URL |

## Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment**:
   ```bash
   copy .env.example .env
   # Edit .env with your values
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

   This starts:
   - Frontend: http://localhost:5173
   - API: http://localhost:3001

## Troubleshooting

### API returns 500 errors
- Check Vercel Function logs in the Vercel Dashboard
- Verify all environment variables are set correctly
- Ensure Supabase service key has correct permissions

### CORS errors
- Verify `FRONTEND_URL` matches your deployed domain
- Check that the URL includes the protocol (https://)

### Authentication not working
- Update Supabase Auth redirect URLs
- Clear browser localStorage and try again
- Check that tokens are being stored correctly

### Build failures
- Run `npm run build` locally to check for TypeScript errors
- Ensure all dependencies are in `package.json`

## Monitoring & Logs

- **Vercel Dashboard**: View deployment logs and function logs
- **Supabase Dashboard**: Monitor database queries and auth events
- **Browser DevTools**: Check network requests and console errors

## Updating Your Deployment

After making changes:

1. **Commit and push**:
   ```bash
   git add .
   git commit -m "Your changes"
   git push
   ```

2. Vercel automatically deploys on push to main branch

## Custom Domain (Optional)

1. Go to Vercel Dashboard → Your Project → Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Update `FRONTEND_URL` environment variable
5. Update Supabase Auth redirect URLs

---

## Quick Reference Commands

```bash
# Install dependencies
npm install

# Local development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Deploy to Vercel
vercel --prod

# Check Vercel logs
vercel logs
```

## Support

If you encounter issues:
1. Check Vercel deployment logs
2. Check Supabase logs
3. Verify environment variables are correct
4. Test API endpoints directly: `https://your-app.vercel.app/api/health`

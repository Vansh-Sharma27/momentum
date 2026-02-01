-- Momentum Database Schema for Supabase
-- Run this in your Supabase SQL Editor

-- Enable UUID extension (usually already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- PROFILES TABLE
-- Extends Supabase auth.users with app-specific data
-- =============================================
CREATE TABLE IF NOT EXISTS profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    name TEXT NOT NULL,
    avatar TEXT DEFAULT '🌱',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create profile automatically when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, name, avatar)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
        '🌱'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- HABITS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS habits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    icon TEXT DEFAULT '✓',
    category TEXT DEFAULT 'general',
    base_sp INTEGER DEFAULT 25,
    difficulty INTEGER DEFAULT 1 CHECK (difficulty >= 1 AND difficulty <= 5),
    flow_id UUID,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_habits_user ON habits(user_id);
CREATE INDEX IF NOT EXISTS idx_habits_active ON habits(user_id, is_active);

-- =============================================
-- COMPLETIONS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS completions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    habit_id UUID REFERENCES habits(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    date DATE NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('done', 'light', 'skipped')),
    sp_earned INTEGER NOT NULL DEFAULT 0,
    skip_reason TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(habit_id, date)
);

CREATE INDEX IF NOT EXISTS idx_completions_user ON completions(user_id);
CREATE INDEX IF NOT EXISTS idx_completions_date ON completions(date);
CREATE INDEX IF NOT EXISTS idx_completions_habit ON completions(habit_id);
CREATE INDEX IF NOT EXISTS idx_completions_user_date ON completions(user_id, date);

-- =============================================
-- USER STATS TABLE
-- Cached aggregate statistics for performance
-- =============================================
CREATE TABLE IF NOT EXISTS user_stats (
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE PRIMARY KEY,
    total_sp INTEGER DEFAULT 0,
    momentum INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    current_chain INTEGER DEFAULT 0,
    longest_chain INTEGER DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create user_stats when profile is created
CREATE OR REPLACE FUNCTION public.handle_new_profile()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_stats (user_id, total_sp, momentum, level, current_chain, longest_chain)
    VALUES (NEW.id, 0, 0, 1, 0, 0);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_created ON profiles;
CREATE TRIGGER on_profile_created
    AFTER INSERT ON profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_profile();

-- =============================================
-- ACHIEVEMENTS TABLE (Static definitions)
-- =============================================
CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT NOT NULL,
    requirement INTEGER NOT NULL,
    category TEXT CHECK (category IN ('streak', 'completion', 'milestone', 'special'))
);

-- =============================================
-- USER ACHIEVEMENTS TABLE (Unlocked achievements)
-- =============================================
CREATE TABLE IF NOT EXISTS user_achievements (
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    achievement_id TEXT REFERENCES achievements(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMPTZ DEFAULT NULL,
    progress REAL DEFAULT 0,
    PRIMARY KEY (user_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS idx_user_achievements_user ON user_achievements(user_id);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can only read/update their own profile
CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

-- Habits: Users can only access their own habits
CREATE POLICY "Users can view own habits"
    ON habits FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own habits"
    ON habits FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own habits"
    ON habits FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own habits"
    ON habits FOR DELETE
    USING (auth.uid() = user_id);

-- Completions: Users can only access their own completions
CREATE POLICY "Users can view own completions"
    ON completions FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own completions"
    ON completions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own completions"
    ON completions FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own completions"
    ON completions FOR DELETE
    USING (auth.uid() = user_id);

-- User Stats: Users can only access their own stats
CREATE POLICY "Users can view own stats"
    ON user_stats FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update own stats"
    ON user_stats FOR UPDATE
    USING (auth.uid() = user_id);

-- User Achievements: Users can only access their own achievements
CREATE POLICY "Users can view own achievements"
    ON user_achievements FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update own achievements"
    ON user_achievements FOR UPDATE
    USING (auth.uid() = user_id);

-- Achievements (static table): Everyone can read
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone can view achievements"
    ON achievements FOR SELECT
    USING (true);

-- =============================================
-- SEED DEFAULT ACHIEVEMENTS
-- =============================================
INSERT INTO achievements (id, name, description, icon, requirement, category) VALUES
    ('first_habit', 'First Step', 'Create your first habit', '🌱', 1, 'milestone'),
    ('first_completion', 'Getting Started', 'Complete your first habit', '✅', 1, 'completion'),
    ('streak_3', 'Three Day Streak', 'Maintain a 3-day streak', '🔥', 3, 'streak'),
    ('streak_7', 'Week Warrior', 'Maintain a 7-day streak', '⚡', 7, 'streak'),
    ('streak_14', 'Two Week Champion', 'Maintain a 14-day streak', '💪', 14, 'streak'),
    ('streak_30', 'Monthly Master', 'Maintain a 30-day streak', '🏆', 30, 'streak'),
    ('completions_10', 'Consistency', 'Complete 10 habits', '📈', 10, 'completion'),
    ('completions_50', 'Dedicated', 'Complete 50 habits', '⭐', 50, 'completion'),
    ('completions_100', 'Centurion', 'Complete 100 habits', '💯', 100, 'completion'),
    ('completions_500', 'Habit Hero', 'Complete 500 habits', '🦸', 500, 'completion'),
    ('level_5', 'Rising Star', 'Reach level 5', '🌟', 5, 'milestone'),
    ('level_10', 'Double Digits', 'Reach level 10', '🎯', 10, 'milestone'),
    ('level_20', 'Unstoppable', 'Reach level 20', '🚀', 20, 'milestone'),
    ('sp_1000', 'SP Collector', 'Earn 1000 SP', '💎', 1000, 'milestone'),
    ('sp_5000', 'SP Master', 'Earn 5000 SP', '👑', 5000, 'milestone'),
    ('first_skip', 'Mindful Skip', 'Skip a habit mindfully (no guilt!)', '🧘', 1, 'special'),
    ('light_version', 'Light Touch', 'Complete a habit with light version', '💡', 1, 'special')
ON CONFLICT (id) DO NOTHING;

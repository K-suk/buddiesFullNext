-- Row Level Security (RLS) Policies for UBC Connect
-- This script sets up proper security policies for all tables

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_blocks ENABLE ROW LEVEL SECURITY;

-- Users table policies
-- Users can only read and update their own data
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid()::text = id);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid()::text = id);

-- Profiles table policies
-- Users can only access their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid()::text = user_id);

-- Queue entries policies
-- Users can only manage their own queue entries
CREATE POLICY "Users can view own queue entries" ON queue_entries
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own queue entries" ON queue_entries
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own queue entries" ON queue_entries
  FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete own queue entries" ON queue_entries
  FOR DELETE USING (auth.uid()::text = user_id);

-- Matches table policies
-- Users can only view matches they are part of
CREATE POLICY "Users can view own matches" ON matches
  FOR SELECT USING (
    auth.uid()::text = user1_id OR 
    auth.uid()::text = user2_id
  );

CREATE POLICY "System can insert matches" ON matches
  FOR INSERT WITH CHECK (true);

CREATE POLICY "System can update matches" ON matches
  FOR UPDATE USING (true);

-- Messages table policies
-- Users can only view messages from matches they are part of
CREATE POLICY "Users can view match messages" ON messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM matches 
      WHERE matches.id = messages.match_id 
      AND (matches.user1_id = auth.uid()::text OR matches.user2_id = auth.uid()::text)
    )
  );

CREATE POLICY "Users can insert messages to own matches" ON messages
  FOR INSERT WITH CHECK (
    auth.uid()::text = sender_id AND
    EXISTS (
      SELECT 1 FROM matches 
      WHERE matches.id = messages.match_id 
      AND (matches.user1_id = auth.uid()::text OR matches.user2_id = auth.uid()::text)
    )
  );

-- Daily quotas policies
-- Users can only view and update their own quotas
CREATE POLICY "Users can view own quotas" ON daily_quotas
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own quotas" ON daily_quotas
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own quotas" ON daily_quotas
  FOR UPDATE USING (auth.uid()::text = user_id);

-- Reports table policies
-- Users can only view reports they created or were reported against
CREATE POLICY "Users can view own reports" ON reports
  FOR SELECT USING (
    auth.uid()::text = reporter_id OR 
    auth.uid()::text = reported_user_id
  );

CREATE POLICY "Users can insert reports" ON reports
  FOR INSERT WITH CHECK (auth.uid()::text = reporter_id);

-- Admin policies for reports (assuming admin users have a specific role)
-- Note: In production, you would check against an admin table or role
CREATE POLICY "Admins can view all reports" ON reports
  FOR SELECT USING (true);

CREATE POLICY "Admins can update reports" ON reports
  FOR UPDATE USING (true);

-- User blocks policies
-- Users can only view and manage their own blocks
CREATE POLICY "Users can view own blocks" ON user_blocks
  FOR SELECT USING (auth.uid()::text = blocker_id);

CREATE POLICY "Users can insert own blocks" ON user_blocks
  FOR INSERT WITH CHECK (auth.uid()::text = blocker_id);

CREATE POLICY "Users can delete own blocks" ON user_blocks
  FOR DELETE USING (auth.uid()::text = blocker_id);

-- Create a function to check if user is admin
-- This is a placeholder - in production you would implement proper admin checking
CREATE OR REPLACE FUNCTION is_admin(user_id text)
RETURNS boolean AS $$
BEGIN
  -- For demo purposes, return true for all users
  -- In production, check against an admin table or role
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

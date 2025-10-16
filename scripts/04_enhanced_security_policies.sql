-- Enhanced Security Policies for UBC Connect
-- This script provides more granular security controls

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view own queue entries" ON queue_entries;
DROP POLICY IF EXISTS "Users can insert own queue entries" ON queue_entries;
DROP POLICY IF EXISTS "Users can update own queue entries" ON queue_entries;
DROP POLICY IF EXISTS "Users can delete own queue entries" ON queue_entries;
DROP POLICY IF EXISTS "Users can view own matches" ON matches;
DROP POLICY IF EXISTS "System can insert matches" ON matches;
DROP POLICY IF EXISTS "System can update matches" ON matches;
DROP POLICY IF EXISTS "Users can view match messages" ON messages;
DROP POLICY IF EXISTS "Users can insert messages to own matches" ON messages;
DROP POLICY IF EXISTS "Users can view own quotas" ON daily_quotas;
DROP POLICY IF EXISTS "Users can insert own quotas" ON daily_quotas;
DROP POLICY IF EXISTS "Users can update own quotas" ON daily_quotas;
DROP POLICY IF EXISTS "Users can view own reports" ON reports;
DROP POLICY IF EXISTS "Users can insert reports" ON reports;
DROP POLICY IF EXISTS "Admins can view all reports" ON reports;
DROP POLICY IF EXISTS "Admins can update reports" ON reports;
DROP POLICY IF EXISTS "Users can view own blocks" ON user_blocks;
DROP POLICY IF EXISTS "Users can insert own blocks" ON user_blocks;
DROP POLICY IF EXISTS "Users can delete own blocks" ON user_blocks;

-- Create admin role and function
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
BEGIN
  -- Check if current user has admin role
  -- In production, you would check against a roles table
  RETURN EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND auth.users.email IN (
      'admin@ubc.ca',  -- Add your admin emails here
      'moderator@ubc.ca'
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Users table - strict policies
CREATE POLICY "users_select_own" ON users
  FOR SELECT USING (auth.uid()::text = id);

CREATE POLICY "users_update_own" ON users
  FOR UPDATE USING (auth.uid()::text = id);

-- No insert policy for users - they should be created through auth system
-- No delete policy for users - they should be soft deleted

-- Profiles table - strict policies
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "profiles_insert_own" ON profiles
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (auth.uid()::text = user_id);

-- Queue entries - strict policies
CREATE POLICY "queue_entries_select_own" ON queue_entries
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "queue_entries_insert_own" ON queue_entries
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "queue_entries_update_own" ON queue_entries
  FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "queue_entries_delete_own" ON queue_entries
  FOR DELETE USING (auth.uid()::text = user_id);

-- Matches - users can only see their own matches
CREATE POLICY "matches_select_own" ON matches
  FOR SELECT USING (
    auth.uid()::text = user1_id OR 
    auth.uid()::text = user2_id
  );

-- Only system can create/update matches (through service role)
CREATE POLICY "matches_insert_system" ON matches
  FOR INSERT WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "matches_update_system" ON matches
  FOR UPDATE USING (auth.role() = 'service_role');

-- Messages - users can only see messages from their matches
CREATE POLICY "messages_select_match_participant" ON messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM matches 
      WHERE matches.id = messages.match_id 
      AND (matches.user1_id = auth.uid()::text OR matches.user2_id = auth.uid()::text)
    )
  );

CREATE POLICY "messages_insert_own_match" ON messages
  FOR INSERT WITH CHECK (
    auth.uid()::text = sender_id AND
    EXISTS (
      SELECT 1 FROM matches 
      WHERE matches.id = messages.match_id 
      AND (matches.user1_id = auth.uid()::text OR matches.user2_id = auth.uid()::text)
    )
  );

-- Daily quotas - users can only access their own
CREATE POLICY "daily_quotas_select_own" ON daily_quotas
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "daily_quotas_insert_own" ON daily_quotas
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "daily_quotas_update_own" ON daily_quotas
  FOR UPDATE USING (auth.uid()::text = user_id);

-- Reports - users can only see reports they created or were reported against
CREATE POLICY "reports_select_own" ON reports
  FOR SELECT USING (
    auth.uid()::text = reporter_id OR 
    auth.uid()::text = reported_user_id
  );

CREATE POLICY "reports_insert_own" ON reports
  FOR INSERT WITH CHECK (auth.uid()::text = reporter_id);

-- Admin policies for reports
CREATE POLICY "reports_admin_select" ON reports
  FOR SELECT USING (is_admin());

CREATE POLICY "reports_admin_update" ON reports
  FOR UPDATE USING (is_admin());

-- User blocks - users can only manage their own blocks
CREATE POLICY "user_blocks_select_own" ON user_blocks
  FOR SELECT USING (auth.uid()::text = blocker_id);

CREATE POLICY "user_blocks_insert_own" ON user_blocks
  FOR INSERT WITH CHECK (auth.uid()::text = blocker_id);

CREATE POLICY "user_blocks_delete_own" ON user_blocks
  FOR DELETE USING (auth.uid()::text = blocker_id);

-- Create indexes for better performance with RLS
CREATE INDEX IF NOT EXISTS idx_users_auth_uid ON users(id);
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_queue_entries_user_id ON queue_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_matches_user1_id ON matches(user1_id);
CREATE INDEX IF NOT EXISTS idx_matches_user2_id ON matches(user2_id);
CREATE INDEX IF NOT EXISTS idx_messages_match_id ON messages(match_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_daily_quotas_user_id ON daily_quotas(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_reporter_id ON reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_reports_reported_user_id ON reports(reported_user_id);
CREATE INDEX IF NOT EXISTS idx_user_blocks_blocker_id ON user_blocks(blocker_id);

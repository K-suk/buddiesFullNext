-- Security Testing Script for UBC Connect
-- This script tests the RLS policies to ensure they work correctly

-- Test 1: Check if RLS is enabled on all tables
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN (
  'users', 'profiles', 'queue_entries', 'matches', 
  'messages', 'daily_quotas', 'reports', 'user_blocks'
)
ORDER BY tablename;

-- Test 2: Check existing policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Test 3: Verify that anonymous users cannot access data
-- This should return empty results if RLS is working
SET ROLE anon;
SELECT 'users' as table_name, count(*) as accessible_rows FROM users
UNION ALL
SELECT 'profiles', count(*) FROM profiles
UNION ALL
SELECT 'queue_entries', count(*) FROM queue_entries
UNION ALL
SELECT 'matches', count(*) FROM matches
UNION ALL
SELECT 'messages', count(*) FROM messages
UNION ALL
SELECT 'daily_quotas', count(*) FROM daily_quotas
UNION ALL
SELECT 'reports', count(*) FROM reports
UNION ALL
SELECT 'user_blocks', count(*) FROM user_blocks;
RESET ROLE;

-- Test 4: Check if authenticated users can only see their own data
-- This should be run with a specific user context
-- Example: Test with a specific user ID
-- SET LOCAL "request.jwt.claims" TO '{"sub": "test-user-id"}';
-- SELECT count(*) FROM users WHERE id = 'test-user-id';

-- Test 5: Verify admin function works
SELECT is_admin() as is_admin_result;

-- Test 6: Check table permissions
SELECT 
  table_name,
  privilege_type,
  is_grantable
FROM information_schema.table_privileges 
WHERE table_schema = 'public'
AND grantee IN ('anon', 'authenticated')
ORDER BY table_name, privilege_type;

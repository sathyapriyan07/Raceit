-- Grant admin role to sathyaccn@gmail.com
-- Run this in your Supabase SQL Editor

DO $$
DECLARE
  uid UUID;
BEGIN
  SELECT id INTO uid FROM auth.users WHERE email = 'sathyaccn@gmail.com';
  IF uid IS NULL THEN
    RAISE NOTICE 'User not found. Have they signed up at /login yet?';
  ELSE
    UPDATE profiles SET role = 'admin' WHERE id = uid;
    RAISE NOTICE 'Admin granted to sathyaccn@gmail.com (%)', uid;
  END IF;
END;
$$;

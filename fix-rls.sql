-- Fix RLS policies - allow public read access, restrict write to admins

-- 1. Grant schema and table access to anon role
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- 2. Drop ALL existing policies and recreate them
DO $$
DECLARE
  t TEXT;
  rec RECORD;
  tables TEXT[] := ARRAY[
    'seasons', 'circuits', 'drivers', 'constructors', 'races',
    'results', 'qualifying', 'sprint_results',
    'driver_standings', 'constructor_standings',
    'driver_team_history', 'weekend_schedule',
    'featured_content', 'hero_banners'
  ];
BEGIN
  FOREACH t IN ARRAY tables
  LOOP
    -- Drop existing policies
    FOR rec IN SELECT policyname FROM pg_policies WHERE tablename = t AND schemaname = 'public'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON %I;', rec.policyname, t);
    END LOOP;

    -- Re-enable RLS
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t);

    -- Allow read for everyone (anon + authenticated)
    EXECUTE format('CREATE POLICY "read_%I" ON %I FOR SELECT USING (true);', t, t);

    -- Allow write only for admins (via profiles lookup)
    EXECUTE format(
      'CREATE POLICY "insert_%I" ON %I FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = ''admin'')
      );',
      t, t
    );
    EXECUTE format(
      'CREATE POLICY "update_%I" ON %I FOR UPDATE USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = ''admin'')
      );',
      t, t
    );
    EXECUTE format(
      'CREATE POLICY "delete_%I" ON %I FOR DELETE USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = ''admin'')
      );',
      t, t
    );
  END LOOP;
END;
$$;

-- 3. Fix profiles table RLS
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update profiles" ON profiles;
DROP POLICY IF EXISTS "read_own_profile" ON profiles;
DROP POLICY IF EXISTS "read_all_profiles_admin" ON profiles;
DROP POLICY IF EXISTS "update_profiles_admin" ON profiles;

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Use a security definer function to avoid RLS recursion
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin');
$$;

-- Profiles policies
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_select_admin" ON profiles
  FOR SELECT USING (is_admin());

CREATE POLICY "profiles_insert" ON profiles
  FOR INSERT WITH CHECK (is_admin());

CREATE POLICY "profiles_update" ON profiles
  FOR UPDATE USING (is_admin());

CREATE POLICY "profiles_delete" ON profiles
  FOR DELETE USING (is_admin());

-- 4. Promote sathyaccn@gmail.com to admin
UPDATE profiles SET role = 'admin' 
WHERE id = (SELECT id FROM auth.users WHERE email = 'sathyaccn@gmail.com');

-- Reusable function to promote any user to admin
CREATE OR REPLACE FUNCTION set_admin(user_email TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE profiles SET role = 'admin' 
  WHERE id = (SELECT id FROM auth.users WHERE email = user_email);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Auto-create profile on signup (idempotent)
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'user')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

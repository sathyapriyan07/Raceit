-- GridFormula Auth & RBAC Migration
-- Run this ONLY if tables already exist from the previous migration

-- 1. Profiles table (links to auth.users for role-based access)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'user')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- 3. RLS on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "Admins can update profiles" ON profiles;
CREATE POLICY "Admins can update profiles"
  ON profiles FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 4. RLS on all data tables (read for everyone, write only for admin)
DO $$
DECLARE
  t TEXT;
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
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t);

    EXECUTE format(
      'DROP POLICY IF EXISTS "Allow read %I" ON %I;', t, t
    );
    EXECUTE format(
      'CREATE POLICY "Allow read %I" ON %I FOR SELECT USING (true);',
      t, t
    );

    EXECUTE format(
      'DROP POLICY IF EXISTS "Allow admin insert %I" ON %I;', t, t
    );
    EXECUTE format(
      'CREATE POLICY "Allow admin insert %I" ON %I FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = ''admin'')
      );',
      t, t
    );

    EXECUTE format(
      'DROP POLICY IF EXISTS "Allow admin update %I" ON %I;', t, t
    );
    EXECUTE format(
      'CREATE POLICY "Allow admin update %I" ON %I FOR UPDATE USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = ''admin'')
      );',
      t, t
    );

    EXECUTE format(
      'DROP POLICY IF EXISTS "Allow admin delete %I" ON %I;', t, t
    );
    EXECUTE format(
      'CREATE POLICY "Allow admin delete %I" ON %I FOR DELETE USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = ''admin'')
      );',
      t, t
    );
  END LOOP;
END;
$$;

-- 5. Function to set a user as admin
CREATE OR REPLACE FUNCTION set_admin(user_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE profiles SET role = 'admin' WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Add updated_at trigger to profiles
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

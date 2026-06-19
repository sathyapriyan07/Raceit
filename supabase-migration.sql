-- GridFormula Supabase Migration
-- Run this in your Supabase SQL Editor

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Seasons
CREATE TABLE seasons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  year INTEGER NOT NULL UNIQUE,
  url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Circuits
CREATE TABLE circuits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  location TEXT,
  country TEXT,
  lat NUMERIC,
  lng NUMERIC,
  alt NUMERIC,
  url TEXT,
  image_url TEXT,
  description TEXT,
  length TEXT,
  turns INTEGER,
  lap_record TEXT,
  lap_record_driver TEXT,
  lap_record_year INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Drivers
CREATE TABLE drivers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  date_of_birth DATE,
  nationality TEXT,
  url TEXT,
  image_url TEXT,
  biography TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Constructors (Teams)
CREATE TABLE constructors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  nationality TEXT,
  url TEXT,
  image_url TEXT,
  biography TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Races
CREATE TABLE races (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  round INTEGER NOT NULL,
  name TEXT NOT NULL,
  date DATE NOT NULL,
  time TIME,
  url TEXT,
  circuit_id UUID REFERENCES circuits(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(season_id, round)
);

-- 6. Results
CREATE TABLE results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  race_id UUID NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
  constructor_id UUID NOT NULL REFERENCES constructors(id) ON DELETE CASCADE,
  grid INTEGER,
  position INTEGER,
  position_text TEXT,
  points NUMERIC NOT NULL DEFAULT 0,
  laps INTEGER,
  time TEXT,
  status TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(race_id, driver_id)
);

-- 7. Qualifying
CREATE TABLE qualifying (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  race_id UUID NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
  constructor_id UUID NOT NULL REFERENCES constructors(id) ON DELETE CASCADE,
  position INTEGER,
  q1 TEXT,
  q2 TEXT,
  q3 TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(race_id, driver_id)
);

-- 8. Sprint Results
CREATE TABLE sprint_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  race_id UUID NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
  constructor_id UUID NOT NULL REFERENCES constructors(id) ON DELETE CASCADE,
  grid INTEGER,
  position INTEGER,
  position_text TEXT,
  points NUMERIC NOT NULL DEFAULT 0,
  laps INTEGER,
  time TEXT,
  status TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(race_id, driver_id)
);

-- 9. Driver Standings
CREATE TABLE driver_standings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  race_id UUID NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
  points NUMERIC NOT NULL DEFAULT 0,
  position INTEGER,
  wins INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(race_id, driver_id)
);

-- 10. Constructor Standings
CREATE TABLE constructor_standings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  race_id UUID NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  constructor_id UUID NOT NULL REFERENCES constructors(id) ON DELETE CASCADE,
  points NUMERIC NOT NULL DEFAULT 0,
  position INTEGER,
  wins INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(race_id, constructor_id)
);

-- 11. Driver Team History
CREATE TABLE driver_team_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
  constructor_id UUID NOT NULL REFERENCES constructors(id) ON DELETE CASCADE,
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(driver_id, constructor_id, season_id)
);

-- 12. Weekend Schedule
CREATE TABLE weekend_schedule (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  race_id UUID NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  session_name TEXT NOT NULL,
  date DATE NOT NULL,
  time TIME,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(race_id, session_name)
);

-- 13. Featured Content
CREATE TABLE featured_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. Hero Banners
CREATE TABLE hero_banners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT,
  entity_type TEXT,
  entity_id UUID,
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. Profiles (for RBAC)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'user');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- RLS: only admins can read/write profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update profiles"
  ON profiles FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- RLS on all data tables: allow read for authenticated+anon, write only for admin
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

    -- Allow read for everyone
    EXECUTE format(
      'CREATE POLICY "Allow read %I" ON %I FOR SELECT USING (true);',
      t, t
    );

    -- Allow write only for admins
    EXECUTE format(
      'CREATE POLICY "Allow admin insert %I" ON %I FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = ''admin'')
      );',
      t, t
    );
    EXECUTE format(
      'CREATE POLICY "Allow admin update %I" ON %I FOR UPDATE USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = ''admin'')
      );',
      t, t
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

-- Function to set a user as admin (run this manually for the first admin)
CREATE OR REPLACE FUNCTION set_admin(user_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE profiles SET role = 'admin' WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Indexes for performance
CREATE INDEX idx_races_season_id ON races(season_id);
CREATE INDEX idx_races_date ON races(date);
CREATE INDEX idx_results_race_id ON results(race_id);
CREATE INDEX idx_results_driver_id ON results(driver_id);
CREATE INDEX idx_results_constructor_id ON results(constructor_id);
CREATE INDEX idx_qualifying_race_id ON qualifying(race_id);
CREATE INDEX idx_sprint_results_race_id ON sprint_results(race_id);
CREATE INDEX idx_driver_standings_race_id ON driver_standings(race_id);
CREATE INDEX idx_driver_standings_driver_id ON driver_standings(driver_id);
CREATE INDEX idx_constructor_standings_race_id ON constructor_standings(race_id);
CREATE INDEX idx_constructor_standings_constructor_id ON constructor_standings(constructor_id);
CREATE INDEX idx_driver_team_history_driver_id ON driver_team_history(driver_id);
CREATE INDEX idx_weekend_schedule_race_id ON weekend_schedule(race_id);
CREATE INDEX idx_featured_content_active ON featured_content(active);
CREATE INDEX idx_hero_banners_active ON hero_banners(active);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOR t IN
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
      AND table_name IN (
        'seasons', 'circuits', 'drivers', 'constructors', 'races',
        'results', 'qualifying', 'sprint_results',
        'driver_standings', 'constructor_standings',
        'driver_team_history', 'weekend_schedule',
        'featured_content', 'hero_banners', 'profiles'
      )
  LOOP
    EXECUTE format(
      'CREATE TRIGGER update_%I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at()',
      t, t
    );
  END LOOP;
END;
$$;

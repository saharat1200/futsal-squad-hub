-- Futsal Squad Hub Database Schema
-- Updated for Supabase PostgreSQL

-- Tables will be created automatically in Supabase with UUID primary keys
-- This schema should be applied to your Supabase database

-- Players table
CREATE TABLE IF NOT EXISTS players (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  nickname VARCHAR(100),
  year INTEGER NOT NULL,
  position VARCHAR(20) NOT NULL CHECK (position IN ('GK', 'FIX', 'ALA', 'PIVOT', 'UNIVERSAL')),
  jersey_number INTEGER,
  photo_url TEXT,
  attendance_count INTEGER DEFAULT 0,
  total_sessions INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Training sessions table
CREATE TABLE IF NOT EXISTS training_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Attendance records table
CREATE TABLE IF NOT EXISTS attendance_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES training_sessions(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  present BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(session_id, player_id)
);

-- Tactical plans table
CREATE TABLE IF NOT EXISTS tactical_plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  player_positions JSONB,
  arrows JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS) for all tables (Supabase-specific feature)
-- Uncomment these lines if you want to enable RLS for security
-- ALTER TABLE players ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE training_sessions ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE tactical_plans ENABLE ROW LEVEL SECURITY;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_players_position ON players(position);
CREATE INDEX IF NOT EXISTS idx_attendance_session_id ON attendance_records(session_id);
CREATE INDEX IF NOT EXISTS idx_attendance_player_id ON attendance_records(player_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance_records(date);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON training_sessions(date);

-- Insert sample data
INSERT INTO players (id, name, nickname, year, position, jersey_number, attendance_count, total_sessions) VALUES
(gen_random_uuid(), 'สมชาย ใจดี', 'ชาย', 3, 'GK', 1, 18, 20),
(gen_random_uuid(), 'วิชัย รักกีฬา', 'ชัย', 2, 'FIX', 4, 20, 20),
(gen_random_uuid(), 'ธนพล เร็วมาก', 'พล', 1, 'ALA', 7, 15, 20),
(gen_random_uuid(), 'กิตติ ยิงแม่น', 'กิต', 3, 'PIVOT', 9, 19, 20),
(gen_random_uuid(), 'อนุชา ทำได้หมด', 'อนุ', 2, 'UNIVERSAL', 10, 17, 20),
(gen_random_uuid(), 'ภูมิ สายลม', 'ภู', 1, 'ALA', 11, 14, 20)
ON CONFLICT DO NOTHING;
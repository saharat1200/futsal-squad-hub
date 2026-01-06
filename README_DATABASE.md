# คู่มือการใช้งานฐานข้อมูล Supabase

## เทคโนโลยีที่ใช้
- **Database**: PostgreSQL (Supabase)
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime
- **Storage**: Supabase Storage

## คุณสมบัติของฐานข้อมูล
- ✅ รองรับ JSON/JSONB fields สำหรับ tactical plans
- ✅ รองรับ UUID primary keys
- ✅ รองรับ Row Level Security (RLS)
- ✅ รองรับ Real-time subscriptions
- ✅ รองรับ Full-text search

## การตั้งค่าเริ่มต้น

### 1. สร้างโปรเจค Supabase
1. ไปที่ [supabase.com](https://supabase.com)
2. สร้างบัญชีใหม่หรือเข้าสู่ระบบ
3. สร้างโปรเจค Supabase ใหม่
4. รอสักครู่ให้ระบบสร้างฐานข้อมูล PostgreSQL ให้เสร็จ

### 2. ตั้งค่า Schema ฐานข้อมูล
1. เข้าสู่หน้า Dashboard ของ Supabase ที่สร้างไว้
2. ไปที่ SQL Editor (Database > SQL Editor)
3. รันคำสั่ง SQL จากไฟล์ `database/schema.sql` เพื่อสร้างตาราง

### 3. ตั้งค่า Environment Variables
สร้างไฟล์ `.env` ใน root directory ของโปรเจค:

```env
# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
SUPABASE_ANON_KEY=your_supabase_anon_key

# Server Configuration
PORT=3001

# API Base URL (for frontend)
VITE_API_URL=http://localhost:3001/api
```

## โครงสร้างตาราง

### ตาราง `players`
- id: UUID (Primary Key)
- name: VARCHAR(255) NOT NULL
- nickname: VARCHAR(100)
- year: INTEGER NOT NULL
- position: VARCHAR(20) NOT NULL (CHECK: 'GK', 'FIX', 'ALA', 'PIVOT', 'UNIVERSAL')
- jersey_number: INTEGER
- photo_url: TEXT
- attendance_count: INTEGER DEFAULT 0
- total_sessions: INTEGER DEFAULT 0
- created_at: TIMESTAMP WITH TIME ZONE DEFAULT NOW()
- updated_at: TIMESTAMP WITH TIME ZONE DEFAULT NOW()

### ตาราง `training_sessions`
- id: UUID (Primary Key)
- date: DATE NOT NULL
- title: VARCHAR(255) NOT NULL
- description: TEXT
- created_at: TIMESTAMP WITH TIME ZONE DEFAULT NOW()
- updated_at: TIMESTAMP WITH TIME ZONE DEFAULT NOW()

### ตาราง `attendance_records`
- id: UUID (Primary Key)
- session_id: UUID (Foreign Key to training_sessions)
- player_id: UUID (Foreign Key to players)
- date: DATE NOT NULL
- present: BOOLEAN DEFAULT FALSE
- created_at: TIMESTAMP WITH TIME ZONE DEFAULT NOW()
- updated_at: TIMESTAMP WITH TIME ZONE DEFAULT NOW()
- UNIQUE constraint: (session_id, player_id)

### ตาราง `tactical_plans`
- id: UUID (Primary Key)
- name: VARCHAR(255) NOT NULL
- description: TEXT
- player_positions: JSONB
- arrows: JSONB
- created_at: TIMESTAMP WITH TIME ZONE DEFAULT NOW()
- updated_at: TIMESTAMP WITH TIME ZONE DEFAULT NOW()

## การเชื่อมต่อจาก Backend

Backend ใช้ Supabase JavaScript client library ในการเชื่อมต่อ:
```javascript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(supabaseUrl, supabaseKey);
```

## การใช้งาน Supabase Functions
- ใช้ Row Level Security (RLS) สำหรับการควบคุมการเข้าถึงข้อมูล
- ใช้ Database Functions สำหรับ business logic ที่ซับซ้อน
- ใช้ Real-time subscriptions สำหรับข้อมูลที่อัปเดตแบบ real-time

## การแก้ไขปัญหา

### ไม่สามารถเชื่อมต่อฐานข้อมูลได้
1. ตรวจสอบว่า Supabase project ทำงานอยู่
2. ตรวจสอบ URL และ keys ใน `.env`
3. ตรวจสอบว่า schema ถูกสร้างแล้วใน Supabase database

### CORS Error
ตรวจสอบว่า backend server ทำงานอยู่ที่ port 3001 และได้ตั้งค่า CORS ถูกต้อง

### RLS Policies
หากใช้งาน RLS ต้องตั้งค่า policies ให้เหมาะสมกับ use cases ของแอปพลิเคชัน
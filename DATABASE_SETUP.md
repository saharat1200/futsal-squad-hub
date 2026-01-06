# คู่มือการตั้งค่าฐานข้อมูล Supabase

## ขั้นตอนการติดตั้ง

### 1. สร้างโปรเจค Supabase
1. ไปที่ [supabase.com](https://supabase.com)
2. สร้างบัญชีใหม่หรือเข้าสู่ระบบ
3. สร้างโปรเจค Supabase ใหม่
4. รอสักครู่ให้ระบบสร้างฐานข้อมูล PostgreSQL ให้เสร็จ

### 2. ตั้งค่า Schema ฐานข้อมูล
1. เข้าสู่หน้า Dashboard ของ Supabase ที่สร้างไว้
2. ไปที่ [SQL Editor](file:///c:/xampp/htdocs/futsal-squad-hub/src/pages/Schedule.tsx) (Database > SQL Editor)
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

**วิธี получения keys:**
- SUPABASE_URL: คัดลอกจาก Project Settings > General > Project URL
- SUPABASE_SERVICE_ROLE_KEY: คัดลอกจาก Project Settings > API > Service role key
- SUPABASE_ANON_KEY: คัดลอกจาก Project Settings > API > anon key

### 4. ติดตั้ง Dependencies
```bash
npm install
```

### 5. รัน Backend Server
```bash
npm run dev:server
```

หรือรันทั้ง frontend และ backend พร้อมกัน:
```bash
npm run dev:all
```

### 6. ตรวจสอบการเชื่อมต่อ
- Backend API: http://localhost:3001/api/health
- Frontend: http://localhost:8080

## โครงสร้างฐานข้อมูล

### ตาราง `players`
- เก็บข้อมูลผู้เล่นทั้งหมด
- มีข้อมูล attendance count และ total sessions

### ตาราง `training_sessions`
- เก็บข้อมูลการฝึกซ้อม

### ตาราง `attendance_records`
- เก็บข้อมูลการเช็คชื่อ
- เชื่อมโยงกับ `training_sessions` และ `players`

### ตาราง `tactical_plans`
- เก็บแผนกลยุทธ์
- ใช้ JSONB fields สำหรับ player positions และ arrows

## การแก้ไขปัญหา

### ไม่สามารถเชื่อมต่อฐานข้อมูลได้
1. ตรวจสอบว่า Supabase project ทำงานอยู่
2. ตรวจสอบ URL และ keys ใน `.env`
3. ตรวจสอบว่า schema ถูกสร้างแล้วใน Supabase database

### CORS Error
ตรวจสอบว่า backend server ทำงานอยู่ที่ port 3001
# ✅ การติดตั้งเสร็จสมบูรณ์

โปรเจค Futsal Squad Hub ได้ถูกย้ายและตั้งค่าเรียบร้อยแล้ว!

## 📍 ตำแหน่งโปรเจค
```
futsal-squad-hub
```

## ✅ สิ่งที่ทำเสร็จแล้ว

1. ✅ สร้างโฟลเดอร์โปรเจค `futsal-squad-hub`
2. ✅ ติดตั้ง dependencies (npm packages)
3. ✅ สร้างไฟล์ `.env` สำหรับ configuration
4. ✅ ตั้งค่า Supabase database configuration

## 🚀 วิธีรันโปรเจค

### วิธีที่ 1: รันพร้อมกัน (แนะนำ)
```bash
cd futsal-squad-hub
npm run dev:all
```

### วิธีที่ 2: รันแยกกัน
**Terminal 1 - Backend:**
```bash
cd futsal-squad-hub
npm run dev:server
```

**Terminal 2 - Frontend:**
```bash
cd futsal-squad-hub
npm run dev
```

## 🌐 URLs

- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:3001/api
- **API Health Check**: http://localhost:3001/api/health

## ⚙️ Configuration

ไฟล์ `.env` ต้องตั้งค่าด้วย Supabase credentials:
- SUPABASE_URL: ค่าจาก Supabase project
- SUPABASE_SERVICE_ROLE_KEY: ค่าจาก Supabase project
- SUPABASE_ANON_KEY: ค่าจาก Supabase project
- Backend Port: `3001`
- Frontend Port: `8080`

## 📋 ตรวจสอบการเชื่อมต่อ Supabase

1. ตรวจสอบว่า Supabase project ทำงานอยู่
2. ตรวจสอบว่า URL และ keys ใน `.env` ถูกต้อง
3. ตรวจสอบว่า schema ถูกสร้างแล้วใน Supabase database

## 🗄️ ฐานข้อมูล

- ใช้ Supabase PostgreSQL database
- ตารางที่มี:
  - `players` - ข้อมูลผู้เล่น (6 คนตัวอย่าง)
  - `training_sessions` - ตารางการฝึกซ้อม
  - `attendance_records` - การเช็คชื่อ
  - `tactical_plans` - แผนกลยุทธ์

## ❓ ถ้ามีปัญหา

### ปัญหา: ไม่สามารถเชื่อมต่อ Supabase
- ตรวจสอบว่า Supabase project ทำงานอยู่
- ตรวจสอบ URL และ keys ใน `.env`

### ปัญหา: Port 3001 หรือ 8080 ถูกใช้งาน
- ตรวจสอบว่าไม่มีโปรแกรมอื่นใช้ port นี้
- หรือแก้ไข port ในไฟล์ `.env`

### ปัญหา: ไม่สามารถเชื่อมต่อฐานข้อมูล
- ตรวจสอบว่า Supabase project ทำงานอยู่
- ตรวจสอบ URL และ keys ใน `.env` ว่าตั้งค่าถูกต้อง

## 📝 หมายเหตุ

- ข้อมูลตัวอย่างจะโหลดอัตโนมัติเมื่อเปิดแอปครั้งแรก
- Backend server จะ restart อัตโนมัติเมื่อแก้ไขโค้ด
- ข้อมูลจะเก็บในฐานข้อมูล Supabase PostgreSQL แทน localStorage

---

**พร้อมใช้งานแล้ว! 🎉**


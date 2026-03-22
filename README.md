# EASYRICE Rice Inspection App

แอปพลิเคชันสำหรับการตรวจสอบคุณภาพข้าว (Rice Inspection) โดยคำนวณผลลัพธ์ตามมาตรฐานที่กำหนด

## วิธีการติดตั้ง (Installation)

โปรเจกต์นี้แบ่งออกเป็น 2 ส่วนหลักคือ Backend และ Frontend คุณต้องติดตั้ง dependencies แยกกันในแต่ละโฟลเดอร์:

### 1. ติดตั้ง Backend
```bash
cd backend
npm install
```

### 2. ติดตั้ง Frontend
```bash
cd frontend
npm install
```

---

## วิธีการรันโปรเจกต์ (Running the App)

คุณต้องรันทั้ง Backend และ Frontend พร้อมกัน:

### 1. รัน Backend
เปิด Terminal ใหม่แล้วไปที่โฟลเดอร์ `backend`:
```bash
cd backend
npm run dev
```
*Backend จะรันอยู่ที่: [http://localhost:3001](http://localhost:3001)*

### 2. รัน Frontend
เปิด Terminal ใหม่แล้วไปที่โฟลเดอร์ `frontend`:
```bash
cd frontend
npm run dev
```
*Frontend จะรันอยู่ที่: [http://localhost:5173](http://localhost:5173)*

---

## API Endpoints (Backend)

ทุกการเรียกใช้ API จะเริ่มต้นด้วย base URL: `http://localhost:3001`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/standard` | ดึงข้อมูลมาตรฐานการตรวจสอบทั้งหมด |
| **GET** | `/history` | ดึงข้อมูลประวัติการตรวจสอบทั้งหมด (รองรับ Query Params: `page`, `limit`) |
| **GET** | `/history/:id` | ดึงรายละเอียดของประวัติการตรวจสอบตาม ID |
| **POST** | `/history` | สร้างรายการตรวจสอบใหม่ (ต้องส่ง `rawData` และ `standardId`) |
| **PUT** | `/history/:id` | แก้ไขข้อมูลบางส่วนในรายการตรวจสอบ (เช่น Note, Price) |
| **POST** | `/history/batch-delete` | ลบรายการตรวจสอบหลายรายการพร้อมกัน (ส่ง `ids` เป็น Array) |
| **DELETE** | `/history` | ลบรายการตรวจสอบหลายรายการ (ทำงานเหมือนกับ batch-delete) |

---

## วิธีใช้งาน `test_data.json` กับหน้า Create Inspection

ไฟล์ `test_data.json` ที่อยู่ใน root directory ของโปรเจกต์ ถูกเตรียมไว้เพื่อทดสอบการจำลองข้อมูลเมล็ดข้าว (Grain Data) สำหรับการคำนวณผลการตรวจสอบ

### ขั้นตอนการใช้งาน:
1. เปิดแอปพลิเคชันไปที่หน้า **Create Inspection** (หรือคลิก "Create Inspection" จากแถบเมนู)
2. กรอกรายละเอียดเบื้องต้น เช่น ชื่อรายการ (Name) และเลือกมาตรฐาน (Standard)
3. ในส่วนของ **"Upload Raw Data (JSON)"**:
   - คลิกเลือกไฟล์ (Choose File)
   - เลือกไฟล์ `test_data.json` ที่อยู่ในโฟลเดอร์หลักของโปรเจกต์
4. เมื่อเลือกไฟล์แล้ว ระบบจะแสดงจำนวนเมล็ดข้าวที่ตรวจพบ (เช่น "Loaded 51 grains successfully.")
5. คลิกปุ่ม **"Submit Inspection"**
6. ระบบจะนำคุณไปยังหน้า **Result** เพื่อแสดงผลลัพธ์ที่ได้รับจากการคำนวณตามมาตรฐานที่เลือก

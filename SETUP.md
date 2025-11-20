# Setup Backend License Validation

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Supabase Database

**A. Buka Supabase Dashboard:**
- Go to https://supabase.com/dashboard
- Pilih project: `hjbehjfuuymalmkkwobr`

**B. Jalankan SQL Schema:**
1. Klik **SQL Editor** di sidebar
2. Klik **New Query**
3. Copy semua isi file `supabase-schema.sql`
4. Paste ke SQL Editor
5. Klik **RUN** untuk execute

**C. Verifikasi:**
- Klik **Table Editor** di sidebar
- Pastikan table `company_list` dan `license_codes` sudah ada

### 3. Configure Environment Variables

File `.env` sudah dibuat dengan credentials Anda. Pastikan isinya:

```env
SUPABASE_URL=https://hjbehjfuuymalmkkwobr.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_anon_key_or_service_role_key
PUBLIC_SUPABASE_URL=https://hjbehjfuuymalmkkwobr.supabase.co
PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

**⚠️ Untuk Production:**
Ganti `SUPABASE_SERVICE_ROLE_KEY` dengan **service_role key** dari Supabase Dashboard → Settings → API

### 4. Run Development Server

```bash
npm run dev
```

Server akan jalan di: `http://localhost:5173`

---

## 📡 API Endpoints

### 1. Validate License (Public)

**GET Request:**
```bash
curl "http://localhost:5173/api/license/validate?license=XXXX-XXXX-XXXX-XXXX"
```

**POST Request:**
```bash
curl -X POST http://localhost:5173/api/license/validate \
  -H "Content-Type: application/json" \
  -d '{"license": "XXXX-XXXX-XXXX-XXXX", "ipAddress": "192.168.1.1"}'
```

**Response:**
```json
{
  "valid": true,
  "message": "License is valid",
  "license": {
    "code": "XXXX-XXXX-XXXX-XXXX",
    "company": "Company Name",
    "frequency": 1,
    "activatedAt": "2024-11-20T02:00:00.000Z",
    "createdAt": "2024-11-20T01:00:00.000Z"
  }
}
```

---

### 2. Get All Licenses & Companies (Admin)

**GET Request:**
```bash
curl http://localhost:5173/api/admin/licenses
```

**Response:**
```json
{
  "licenses": [...],
  "companies": [...]
}
```

---

### 3. Create New Company (Auto-generate License)

**POST Request:**
```bash
curl -X POST http://localhost:5173/api/admin/licenses \
  -H "Content-Type: application/json" \
  -d '{"action": "createCompany", "company": "New Company Name", "frequency": 1}'
```

**Response:**
```json
{
  "success": true,
  "company": {
    "id": 1,
    "company": "New Company Name",
    "frekuensi": 1,
    "status": "active"
  }
}
```

✅ **License akan otomatis ter-generate** dengan format: `XXXX-XXXX-XXXX-XXXX`

---

### 4. Generate License for Existing Company

**POST Request:**
```bash
curl -X POST http://localhost:5173/api/admin/licenses \
  -H "Content-Type: application/json" \
  -d '{"action": "generate", "companyId": 1}'
```

---

### 5. Revoke License

**POST Request:**
```bash
curl -X POST http://localhost:5173/api/admin/licenses \
  -H "Content-Type: application/json" \
  -d '{"action": "revoke", "companyId": 1}'
```

---

## 🔧 Features

✅ **Auto-generate License Code** - Format: `XXXX-XXXX-XXXX-XXXX`  
✅ **License Validation** - Verify license by code  
✅ **IP Tracking** - Auto-save IP address on first activation  
✅ **Company Management** - Create/view companies  
✅ **License Management** - Generate/revoke licenses  

---

## 🐛 Troubleshooting

### Error: "Failed to fetch licenses"

**Penyebab:**
1. Table belum dibuat di Supabase
2. RLS policies belum di-setup
3. Environment variables tidak benar

**Solusi:**
1. Jalankan `supabase-schema.sql` di Supabase SQL Editor
2. Pastikan `.env` sudah benar
3. Restart development server: `npm run dev`

### TypeScript Errors

TypeScript errors di `db.ts` tentang types tidak akan mempengaruhi runtime. Aplikasi akan tetap jalan dengan normal.

---

## 📁 Project Structure

```
backend-license-validation/
├── src/
│   ├── lib/
│   │   ├── server/
│   │   │   └── db.ts              # Database functions
│   │   └── types/
│   │       └── database.types.ts   # TypeScript types
│   └── routes/
│       └── api/
│           ├── license/
│           │   └── validate/
│           │       └── +server.ts  # Validation endpoint
│           └── admin/
│               └── licenses/
│                   └── +server.ts  # Admin endpoints
├── .env                            # Environment variables (NOT in git)
├── .env.example                    # Template env file
├── supabase-schema.sql             # Database schema
└── package.json
```

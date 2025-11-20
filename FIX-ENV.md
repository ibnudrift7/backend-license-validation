# 🔧 Fix Environment Variables Error

## ❌ Error yang Muncul:
```
SUPABASE_URL environment variable is required
```

## 🎯 Penyebabnya:
1. File `.env` ada duplikasi variable `SUPABASE_SERVICE_ROLE_KEY`
2. SvelteKit belum load environment variables dengan benar

---

## ✅ Solusi: Update File `.env`

### 1. Buka file `.env` Anda

### 2. **HAPUS SEMUA ISI** file `.env`

### 3. **COPY & PASTE** kode ini (tanpa duplikasi):

```env
# Supabase Configuration (Server-side)
SUPABASE_URL=https://hjbehjfuuymalmkkwobr.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhqYmVoamZ1dXltYWxta2t3b2JyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEwNjU0MTIsImV4cCI6MjA3NjY0MTQxMn0.O-4FSK2GSHzGqsfyFgY9uBBHxB_mgxV6Jku-gQf35H4

# Public keys (Client-side - optional)
PUBLIC_SUPABASE_URL=https://hjbehjfuuymalmkkwobr.supabase.co
PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhqYmVoamZ1dXltYWxta2t3b2JyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEwNjU0MTIsImV4cCI6MjA3NjY0MTQxMn0.O-4FSK2GSHzGqsfyFgY9uBBHxB_mgxV6Jku-gQf35H4
```

### 4. **SAVE** file `.env`

### 5. **RESTART** development server

Tekan `Ctrl+C` di terminal, lalu jalankan lagi:
```bash
npm run dev
```

---

## 🔍 Cek Apakah Sudah Benar

Setelah restart, di terminal Anda harus melihat:

```
🔧 Loading environment variables...
📍 SUPABASE_URL: ✅ Loaded
📍 SUPABASE_SERVICE_ROLE_KEY: ✅ Loaded
```

Jika masih muncul `❌ Missing`, berarti `.env` file belum benar.

---

## ⚠️ Kesalahan yang Sering Terjadi

### ❌ SALAH - Ada Duplikasi:
```env
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
PUBLIC_SUPABASE_URL=...
PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...  ← DUPLIKAT! HAPUS INI!
```

### ✅ BENAR - Tidak Ada Duplikasi:
```env
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
PUBLIC_SUPABASE_URL=...
PUBLIC_SUPABASE_ANON_KEY=...
```

**Total hanya 4 variables!**

---

## 🚀 Test Setelah Fix

1. **Restart server:**
   ```bash
   npm run dev
   ```

2. **Test API:**
   ```bash
   curl http://localhost:5173/api/admin/licenses
   ```

3. **Buka Admin Panel:**
   ```
   http://localhost:5173/admin
   ```

Seharusnya tidak ada error lagi! ✅

# API Documentation - License Validation System

## Base URL
```
http://localhost:5173
```

---

## 📡 Public API Endpoints

### 1. Validate License

Check if a license code is valid and active.

#### **GET** `/api/license/validate`

**Query Parameters:**
- `license` (required): License code to validate
- `ip` (optional): IP address to track

**Example Request:**
```bash
curl "http://localhost:5173/api/license/validate?license=ABCD-1234-EFGH-5678"

# With IP address
curl "http://localhost:5173/api/license/validate?license=ABCD-1234-EFGH-5678&ip=192.168.1.100"
```

**Success Response (200):**
```json
{
  "valid": true,
  "message": "License is valid and active",
  "license": {
    "code": "ABCD-1234-EFGH-5678",
    "company": "PT Example Indonesia",
    "frequency": 1,
    "activatedAt": "2024-11-20T03:00:00.000Z",
    "createdAt": "2024-11-20T02:00:00.000Z",
    "ipAddress": "192.168.1.100"
  }
}
```

**Error Response - License Not Found (200):**
```json
{
  "valid": false,
  "message": "License code not found",
  "license": null
}
```

**Error Response - License Revoked (200):**
```json
{
  "valid": false,
  "message": "License has been revoked and is no longer active",
  "license": null
}
```

**Error Response - Company Inactive (200):**
```json
{
  "valid": false,
  "message": "Company is inactive",
  "license": null
}
```

---

#### **POST** `/api/license/validate`

**Request Body:**
```json
{
  "license": "ABCD-1234-EFGH-5678",
  "ipAddress": "192.168.1.100"
}
```

**Example Request:**
```bash
curl -X POST http://localhost:5173/api/license/validate \
  -H "Content-Type: application/json" \
  -d '{
    "license": "ABCD-1234-EFGH-5678",
    "ipAddress": "192.168.1.100"
  }'
```

**Response:** Same as GET method above

---

## 🔐 Admin API Endpoints

### 2. Get All Licenses & Companies

Fetch all companies and their licenses.

#### **GET** `/api/admin/licenses`

**Example Request:**
```bash
curl http://localhost:5173/api/admin/licenses
```

**Success Response (200):**
```json
{
  "licenses": [
    {
      "id": 1,
      "codes": "ABCD-1234-EFGH-5678",
      "company_id": 1,
      "status": "active",
      "date_created": "2024-11-20T02:00:00.000Z",
      "date_activated": "2024-11-20T03:00:00.000Z",
      "ip_v4": "192.168.1.100",
      "company_list": {
        "company": "PT Example Indonesia"
      }
    }
  ],
  "companies": [
    {
      "id": 1,
      "company": "PT Example Indonesia",
      "frekuensi": 1,
      "status": "active",
      "created_at": "2024-11-20T01:00:00.000Z"
    }
  ]
}
```

---

### 3. Create New Company (Auto-generates License)

Create a new company and automatically generate its first license.

#### **POST** `/api/admin/licenses`

**Request Body:**
```json
{
  "action": "createCompany",
  "company": "PT New Company",
  "frequency": 1
}
```

**Example Request:**
```bash
curl -X POST http://localhost:5173/api/admin/licenses \
  -H "Content-Type: application/json" \
  -d '{
    "action": "createCompany",
    "company": "PT New Company",
    "frequency": 1
  }'
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Company created and license auto-generated",
  "company": {
    "id": 2,
    "company": "PT New Company",
    "frekuensi": 1,
    "status": "active",
    "created_at": "2024-11-20T04:00:00.000Z"
  }
}
```

**Note:** License code will be visible in server console logs:
```
✅ Auto-generated license: XXXX-YYYY-ZZZZ-WWWW for company: PT New Company
```

---

### 4. Generate Additional License

Generate a new license for an existing company.

#### **POST** `/api/admin/licenses`

**Request Body:**
```json
{
  "action": "generate",
  "companyId": 1
}
```

**Example Request:**
```bash
curl -X POST http://localhost:5173/api/admin/licenses \
  -H "Content-Type: application/json" \
  -d '{
    "action": "generate",
    "companyId": 1
  }'
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "License generated successfully",
  "license": {
    "id": 3,
    "codes": "QRST-9876-UVWX-5432",
    "company_id": 1,
    "status": "active",
    "date_created": "2024-11-20T05:00:00.000Z",
    "date_activated": null,
    "ip_v4": null
  }
}
```

---

### 5. Revoke License

Revoke an active license (makes it invalid).

#### **POST** `/api/admin/licenses`

**Request Body:**
```json
{
  "action": "revoke",
  "licenseId": 1
}
```

**Example Request:**
```bash
curl -X POST http://localhost:5173/api/admin/licenses \
  -H "Content-Type: application/json" \
  -d '{
    "action": "revoke",
    "licenseId": 1
  }'
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "License revoked successfully",
  "license": {
    "id": 1,
    "codes": "ABCD-1234-EFGH-5678",
    "company_id": 1,
    "status": "revoked",
    "date_created": "2024-11-20T02:00:00.000Z",
    "date_activated": "2024-11-20T03:00:00.000Z",
    "ip_v4": "192.168.1.100"
  }
}
```

---

## 🎨 Frontend Admin Panel

Visit the admin panel at:
```
http://localhost:5173/admin
```

### Features:
- ✅ View all companies and their licenses
- ✅ Create new company (auto-generates license)
- ✅ Generate additional licenses for companies
- ✅ Revoke licenses with confirmation dialog
- ✅ Visual status indicators (active/revoked)
- ✅ Real-time updates after actions

---

## 🔧 Testing Examples

### Test Flow 1: Create Company & Validate License

```bash
# 1. Create company
curl -X POST http://localhost:5173/api/admin/licenses \
  -H "Content-Type: application/json" \
  -d '{"action":"createCompany","company":"Test Company","frequency":1}'

# Response will show company created
# Check server logs for auto-generated license code

# 2. Validate the license (use code from logs)
curl "http://localhost:5173/api/license/validate?license=XXXX-XXXX-XXXX-XXXX"

# Should return valid: true
```

### Test Flow 2: Revoke License

```bash
# 1. Get all licenses to find license ID
curl http://localhost:5173/api/admin/licenses

# 2. Revoke license (use ID from response)
curl -X POST http://localhost:5173/api/admin/licenses \
  -H "Content-Type: application/json" \
  -d '{"action":"revoke","licenseId":1}'

# 3. Try to validate revoked license
curl "http://localhost:5173/api/license/validate?license=XXXX-XXXX-XXXX-XXXX"

# Should return: "License has been revoked and is no longer active"
```

---

## 📝 License Code Format

Auto-generated license codes follow this format:
```
XXXX-XXXX-XXXX-XXXX
```

- 4 segments of 4 characters each
- Uses characters: `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`
- Excludes confusing characters: `0`, `O`, `I`, `1`
- Example: `A3B5-C7D9-E2F4-G6H8`

---

## ⚠️ Error Responses

**400 Bad Request:**
```json
{
  "error": "License code is required"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Internal server error",
  "details": "Error message here"
}
```

---

## 🚀 Quick Start Commands

```bash
# Start dev server
npm run dev

# Test validate endpoint
curl "http://localhost:5173/api/license/validate?license=TEST-CODE-HERE"

# Test admin endpoints
curl http://localhost:5173/api/admin/licenses

# Open admin panel
open http://localhost:5173/admin
```

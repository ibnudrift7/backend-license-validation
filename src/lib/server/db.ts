import { neon } from "@neondatabase/serverless"

// Create a singleton SQL client
let sql: ReturnType<typeof neon> | null = null

export function getSql() {
  if (!sql) {
    const databaseUrl = process.env.POSTGRES_URL
    if (!databaseUrl) {
      throw new Error("POSTGRES_URL environment variable is required")
    }
    sql = neon(databaseUrl)
  }
  return sql
}

export interface LicenseCode {
  id: number
  codes: string
  company_id: number
  status: "active" | "revoked"
  date_created: string
  date_activated: string | null
  ip_v4: string | null
}

export interface Company {
  id: number
  company: string
  frekuensi: number
  status: "active" | "inactive"
  created_at: string
}

// License validation function
export async function validateLicense(licenseCode: string, ipAddress?: string) {
  const sql = getSql()

  try {
    const result = await sql`
      SELECT l.*, c.company, c.frekuensi
      FROM license_codes l
      JOIN company_list c ON l.company_id = c.id
      WHERE l.codes = ${licenseCode}
      AND l.status = 'active'
      AND c.status = 'active'
      LIMIT 1
    `

    if (result.length === 0) {
      return {
        valid: false,
        message: "License not found or invalid",
        license: null,
      }
    }

    const license = result[0]

    // Update IP address if provided
    if (ipAddress && !license.ip_v4) {
      await sql`
        UPDATE license_codes
        SET ip_v4 = ${ipAddress}, date_activated = NOW()
        WHERE id = ${license.id}
      `
    }

    return {
      valid: true,
      message: "License is valid",
      license: {
        code: license.codes,
        company: license.company,
        frequency: license.frekuensi,
        activatedAt: license.date_activated,
        createdAt: license.date_created,
      },
    }
  } catch (error) {
    console.error("License validation error:", error)
    return {
      valid: false,
      message: "Error validating license",
      license: null,
    }
  }
}

// Get all companies
export async function getCompanies() {
  const sql = getSql()
  const result = await sql`SELECT * FROM company_list WHERE status = 'active' ORDER BY company ASC`
  return result
}

// Get all licenses
export async function getLicenses() {
  const sql = getSql()
  const result = await sql`
    SELECT l.*, c.company
    FROM license_codes l
    JOIN company_list c ON l.company_id = c.id
    ORDER BY l.date_created DESC
  `
  return result
}

// Create a new company
export async function createCompany(company: string, frequency = 1) {
  const sql = getSql()
  const result = await sql`
    INSERT INTO company_list (company, frekuensi, status)
    VALUES (${company}, ${frequency}, 'active')
    RETURNING *
  `
  return result[0]
}

// Generate a new license
export async function generateLicense(companyId: number) {
  const sql = getSql()
  const result = await sql`
    INSERT INTO license_codes (company_id, status)
    VALUES (${companyId}, 'active')
    RETURNING *
  `
  return result[0]
}

// Revoke a license
export async function revokeLicense(licenseId: number) {
  const sql = getSql()
  const result = await sql`
    UPDATE license_codes
    SET status = 'revoked'
    WHERE id = ${licenseId}
    RETURNING *
  `
  return result[0]
}

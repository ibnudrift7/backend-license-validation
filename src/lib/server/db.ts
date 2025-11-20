import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { randomBytes } from "crypto"
import type { Database } from "$lib/types/database.types"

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
  frekuensi: "monthly" | "yearly"
  status: "active" | "inactive"
  created_at: string
}

// Create a singleton Supabase client for server-side usage
let supabase: SupabaseClient<Database> | null = null

// Generate a random license code
function generateLicenseCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" // Exclude confusing chars: 0, O, I, 1
  const segments = 4
  const segmentLength = 4
  const code: string[] = []

  for (let i = 0; i < segments; i++) {
    let segment = ""
    for (let j = 0; j < segmentLength; j++) {
      const randomIndex = randomBytes(1)[0] % chars.length
      segment += chars[randomIndex]
    }
    code.push(segment)
  }

  return code.join("-") // Format: XXXX-XXXX-XXXX-XXXX
}

export async function getActiveLicenseByCompany(companyId: number): Promise<LicenseCode | null> {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from("license_codes")
    .select("*")
    .eq("company_id", companyId)
    .eq("status", "active")
    .limit(1)
    .maybeSingle()

  if (error && error.code !== "PGRST116") {
    console.error("❌ Error checking active license:", error)
    throw error
  }

  return (data as LicenseCode | null) ?? null
}

export async function findLicenseByCode(licenseCode: string): Promise<LicenseCode | null> {
  console.log("🔍 findLicenseByCode called with code:", licenseCode)
  const client = getSupabaseClient()
  const { data, error } = await client
    .from("license_codes")
    .select("*")
    .eq("codes", licenseCode)
    .limit(1)
    .maybeSingle()

  if (error && error.code !== "PGRST116") {
    console.error("❌ Error finding license by code:", error)
    throw error
  }

  console.log("🔍 findLicenseByCode result:", data)
  return (data as LicenseCode | null) ?? null
}

export function getSupabaseClient() {
  if (!supabase) {
    const url = process.env.SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!url) {
      console.error("❌ SUPABASE_URL is not set in environment variables")
      throw new Error("SUPABASE_URL environment variable is required")
    }

    if (!key) {
      console.error("❌ SUPABASE_SERVICE_ROLE_KEY is not set in environment variables")
      throw new Error("SUPABASE_SERVICE_ROLE_KEY environment variable is required")
    }

    console.log("✅ Initializing Supabase client...")
    supabase = createClient<Database>(url, key, {
      auth: { persistSession: false }
    })
    console.log("✅ Supabase client initialized successfully")
  }
  return supabase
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
  frekuensi: "monthly" | "yearly"
  status: "active" | "inactive"
  created_at: string
}

// License validation function
export async function validateLicense(licenseCode: string, ipAddress?: string) {
  const client = getSupabaseClient()

  try {
    // First, check if license exists (regardless of status)
    const { data: licenseCheck, error: checkError } = await client
      .from("license_codes")
      .select("*, company_list(company, frekuensi, status)")
      .eq("codes", licenseCode)
      .limit(1)
      .single()

    if (checkError || !licenseCheck) {
      return {
        valid: false,
        message: "License code not found",
        license: null,
      }
    }

    const license = licenseCheck as any

    // Check if license is revoked
    if (license.status === "revoked") {
      return {
        valid: false,
        message: "License has been revoked and is no longer active",
        license: null,
      }
    }

    // Check if company is inactive
    if (license.company_list?.status === "inactive") {
      return {
        valid: false,
        message: "Company is inactive",
        license: null,
      }
    }

    // License is valid and active
    // Update IP address if provided and not yet set
    if (ipAddress && !license.ip_v4) {
      await client
        .from("license_codes")
        // @ts-expect-error - Supabase type inference issue
        .update({ ip_v4: ipAddress, date_activated: new Date().toISOString() })
        .eq("id", license.id)
    }

    return {
      valid: true,
      message: "License is valid and active",
      license: {
        code: license.codes,
        company: license.company_list?.company,
        frequency: license.company_list?.frekuensi,
        activatedAt: license.date_activated,
        createdAt: license.date_created,
        ipAddress: license.ip_v4,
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
  const client = getSupabaseClient()
  const { data, error } = await client
    .from("company_list")
    .select("*")
    .eq("status", "active")
    .order("company", { ascending: true })

  if (error) throw error
  return data || []
}

// Get all licenses
export async function getLicenses() {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from("license_codes")
    .select("*")
    .order("date_created", { ascending: false })

  if (error) {
    console.error("❌ Error fetching licenses:", error)
    throw error
  }
  
  console.log("📋 getLicenses - raw data from DB:", JSON.stringify(data?.[0], null, 2))
  console.log("📋 getLicenses - total records:", data?.length)
  
  return data || []
}

// Create a new company and auto-generate license
export async function createCompany(company: string, frequency: "monthly" | "yearly" = "monthly") {
  const client = getSupabaseClient()
  
  // Create company
  const { data: companyData, error: companyError } = await client
    .from("company_list")
    .insert({ company, frekuensi: frequency, status: "active" } as any)
    .select()
    .single()

  if (companyError) {
    console.error("❌ Error creating company:", companyError)
    throw companyError
  }

  // Auto-generate license for the new company
  try {
    const licenseCode = generateLicenseCode()
    const { data: licenseData, error: licenseError } = await client
      .from("license_codes")
      .insert({ 
        codes: licenseCode, 
        company_id: (companyData as any).id, 
        status: "active",
        date_created: new Date().toISOString()
      } as any)
      .select()
      .single()

    if (licenseError) {
      console.error("❌ Error generating license:", licenseError)
      // Don't throw, company already created
    } else {
      console.log("✅ Auto-generated license:", licenseCode, "for company:", company)
    }
  } catch (licenseGenError) {
    console.error("❌ Failed to auto-generate license:", licenseGenError)
  }

  return companyData
}

// Generate a new license for existing company
export async function generateLicense(companyId: number) {
  const client = getSupabaseClient()
  const licenseCode = generateLicenseCode()
  
  const { data, error } = await client
    .from("license_codes")
    .insert({ 
      codes: licenseCode,
      company_id: companyId, 
      status: "active",
      date_created: new Date().toISOString()
    } as any)
    .select()
    .single()

  if (error) {
    console.error("❌ Error generating license:", error)
    throw error
  }
  
  console.log("✅ Generated license:", licenseCode, "for company ID:", companyId)
  return data
}

// Revoke a license
export async function revokeLicense(licenseId: number) {
  console.log("🔧 revokeLicense called with ID:", licenseId, "type:", typeof licenseId)
  const client = getSupabaseClient()
  const { data, error } = await client
    .from("license_codes")
    // @ts-expect-error - Supabase type inference issue with update
    .update({ status: "revoked" })
    .eq("id", licenseId)
    .select()
    .single()

  if (error) {
    console.error("❌ Error revoking license:", error)
    throw error
  }
  console.log("✅ License revoked in DB:", data)
  return data
}

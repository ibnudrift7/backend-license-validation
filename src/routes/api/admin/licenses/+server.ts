import { json } from "@sveltejs/kit"
import { getLicenses, createCompany, generateLicense, revokeLicense, getCompanies, getActiveLicenseByCompany, findLicenseByCode } from "$lib/server/db"
import type { RequestHandler } from "./$types"

export const GET: RequestHandler = async () => {
  try {
    const licenses = await getLicenses()
    const companies = await getCompanies()
    
    console.log("🔍 API GET - First license:", JSON.stringify(licenses[0], null, 2))
    console.log("🔍 API GET - licenses count:", licenses.length)
    console.log("🔍 API GET - companies count:", companies.length)
    
    return json({ licenses, companies })
  } catch (error) {
    console.error("Error fetching licenses:", error)
    return json({ error: "Failed to fetch licenses" }, { status: 500 })
  }
}

export const POST: RequestHandler = async ({ request }) => {
  try {
    const body = await request.json()
    const { action, companyId, licenseId, licenseCode, company, frequency } = body

    console.log("📥 Admin API Request:", { action, companyId, licenseId, licenseCode, company, frequency })

    const normalizedCompanyId = typeof companyId === "string" ? Number(companyId) : companyId
    const normalizedLicenseId = typeof licenseId === "string" ? Number(licenseId) : licenseId

    // Create new company (auto-generates license)
    if (action === "createCompany") {
      if (!company) {
        return json({ error: "Company name is required" }, { status: 400 })
      }
      const newCompany = await createCompany(company, frequency || 1)
      return json({ 
        success: true, 
        message: "Company created and license auto-generated",
        company: newCompany 
      })
    }

    // Generate additional license for existing company
    if (action === "generate") {
      if (!normalizedCompanyId || Number.isNaN(normalizedCompanyId)) {
        return json({ error: "Company ID is required" }, { status: 400 })
      }

      const existing = await getActiveLicenseByCompany(normalizedCompanyId)
      if (existing) {
        return json({ error: "Company already has an active license" }, { status: 400 })
      }

      const license = await generateLicense(normalizedCompanyId)
      return json({ 
        success: true, 
        message: "License generated successfully",
        license 
      })
    }

    // Revoke a license by license ID
    if (action === "revoke") {
      console.log("🔍 Revoke request - raw licenseId:", licenseId, "type:", typeof licenseId)
      console.log("🔍 Revoke request - normalized licenseId:", normalizedLicenseId)
      console.log("🔍 Revoke request - licenseCode:", licenseCode)
      console.log("🔍 Revoke request - normalizedLicenseId:", normalizedLicenseId)
      
      let idToRevoke = normalizedLicenseId

      if ((!idToRevoke || Number.isNaN(idToRevoke)) && licenseCode) {
        console.log("🔍 Trying to find license by code:", licenseCode)
        const licenseRecord = await findLicenseByCode(licenseCode)
        console.log("🔍 Found license record:", licenseRecord)
        idToRevoke = licenseRecord?.id
      }

      console.log("🔍 Final idToRevoke:", idToRevoke)

      if (!idToRevoke || Number.isNaN(idToRevoke)) {
        console.error("❌ No valid ID to revoke - licenseId:", licenseId, "licenseCode:", licenseCode)
        return json({ 
          error: "License ID is required", 
          debug: { licenseId, normalizedLicenseId, licenseCode, idToRevoke }
        }, { status: 400 })
      }

      const revoked = await revokeLicense(idToRevoke)
      console.log("✅ License revoked successfully:", revoked)
      return json({ 
        success: true, 
        message: "License revoked successfully",
        license: revoked 
      })
    }

    return json({ error: "Invalid action. Use: createCompany, generate, or revoke" }, { status: 400 })
  } catch (error) {
    console.error("Admin API error:", error)
    return json({ 
      error: "Internal server error", 
      details: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 })
  }
}

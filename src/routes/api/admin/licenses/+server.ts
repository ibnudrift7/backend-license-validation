import { json } from "@sveltejs/kit"
import { getLicenses, createCompany, generateLicense, revokeLicense, getCompanies, getActiveLicenseByCompany, findLicenseByCode } from "$lib/server/db"
import type { RequestHandler } from "./$types"

export const GET: RequestHandler = async () => {
  try {
    const licenses = await getLicenses()
    const companies = await getCompanies()
    return json({ licenses, companies })
  } catch (error) {
    console.error("Error fetching licenses:", error)
    return json({ error: "Failed to fetch licenses" }, { status: 500 })
  }
}

export const POST: RequestHandler = async ({ request }) => {
  try {
    const { action, companyId, licenseId, licenseCode, company, frequency } = await request.json()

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
      if (!companyId) {
        return json({ error: "Company ID is required" }, { status: 400 })
      }

      const existing = await getActiveLicenseByCompany(companyId)
      if (existing) {
        return json({ error: "Company already has an active license" }, { status: 400 })
      }

      const license = await generateLicense(companyId)
      return json({ 
        success: true, 
        message: "License generated successfully",
        license 
      })
    }

    // Revoke a license by license ID
    if (action === "revoke") {
      let idToRevoke = licenseId

      if (!idToRevoke && licenseCode) {
        const licenseRecord = await findLicenseByCode(licenseCode)
        idToRevoke = licenseRecord?.id
      }

      if (!idToRevoke) {
        return json({ error: "License ID is required" }, { status: 400 })
      }

      const revoked = await revokeLicense(idToRevoke)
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

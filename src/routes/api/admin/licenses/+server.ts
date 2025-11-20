import { json } from "@sveltejs/kit"
import { getLicenses, createCompany, generateLicense, revokeLicense, getCompanies } from "$lib/server/db"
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
    const { action, companyId, company, frequency } = await request.json()

    if (action === "generate") {
      if (!companyId) {
        return json({ error: "Company ID is required" }, { status: 400 })
      }
      const license = await generateLicense(companyId)
      return json({ success: true, license })
    }

    if (action === "createCompany") {
      if (!company) {
        return json({ error: "Company name is required" }, { status: 400 })
      }
      const newCompany = await createCompany(company, frequency || 1)
      return json({ success: true, company: newCompany })
    }

    if (action === "revoke") {
      if (!companyId) {
        return json({ error: "License ID is required" }, { status: 400 })
      }
      const revoked = await revokeLicense(companyId)
      return json({ success: true, license: revoked })
    }

    return json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("Admin API error:", error)
    return json({ error: "Internal server error" }, { status: 500 })
  }
}

import { json } from "@sveltejs/kit"
import { validateLicense } from "$lib/server/db"
import type { RequestHandler } from "./$types"

export const POST: RequestHandler = async ({ request }) => {
  try {
    const { license, ipAddress } = await request.json()

    if (!license || typeof license !== "string") {
      return json({ error: "License code is required" }, { status: 400 })
    }

    const result = await validateLicense(license, ipAddress)
    return json(result)
  } catch (error) {
    console.error("Validation endpoint error:", error)
    return json({ error: "Internal server error" }, { status: 500 })
  }
}

export const GET: RequestHandler = async ({ url }) => {
  try {
    const license = url.searchParams.get("license")
    const ipAddress = url.searchParams.get("ip")

    if (!license || typeof license !== "string") {
      return json({ error: "License code is required" }, { status: 400 })
    }

    const result = await validateLicense(license, ipAddress || undefined)
    return json(result)
  } catch (error) {
    console.error("Validation endpoint error:", error)
    return json({ error: "Internal server error" }, { status: 500 })
  }
}

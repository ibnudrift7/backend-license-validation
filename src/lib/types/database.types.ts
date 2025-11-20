export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      company_list: {
        Row: {
          id: number
          company: string
          frekuensi: number
          status: "active" | "inactive"
          created_at: string
        }
        Insert: {
          id?: number
          company: string
          frekuensi?: number
          status?: "active" | "inactive"
          created_at?: string
        }
        Update: {
          id?: number
          company?: string
          frekuensi?: number
          status?: "active" | "inactive"
          created_at?: string
        }
      }
      license_codes: {
        Row: {
          id: number
          codes: string
          company_id: number
          status: "active" | "revoked"
          date_created: string
          date_activated: string | null
          ip_v4: string | null
        }
        Insert: {
          id?: number
          codes: string
          company_id: number
          status?: "active" | "revoked"
          date_created?: string
          date_activated?: string | null
          ip_v4?: string | null
        }
        Update: {
          id?: number
          codes?: string
          company_id?: number
          status?: "active" | "revoked"
          date_created?: string
          date_activated?: string | null
          ip_v4?: string | null
        }
      }
    }
  }
}

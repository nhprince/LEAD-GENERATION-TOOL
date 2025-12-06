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
      leads: {
        Row: {
          address: string | null
          business_name: string | null
          created_at: string | null
          email: string | null
          id: number
          phone: string | null
          rating: number | null
          reviews_count: number | null
          status: string | null
          user_id: string | null
          website: string | null
        }
        Insert: {
          address?: string | null
          business_name?: string | null
          created_at?: string | null
          email?: string | null
          id?: number
          phone?: string | null
          rating?: number | null
          reviews_count?: number | null
          status?: string | null
          user_id?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          business_name?: string | null
          created_at?: string | null
          email?: string | null
          id?: number
          phone?: string | null
          rating?: number | null
          reviews_count?: number | null
          status?: string | null
          user_id?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          access_granted: boolean | null
          created_at: string | null
          credits_remaining: number | null
          email: string
          id: string
          role: string | null
        }
        Insert: {
          access_granted?: boolean | null
          created_at?: string | null
          credits_remaining?: number | null
          email: string
          id: string
          role?: string | null
        }
        Update: {
          access_granted?: boolean | null
          created_at?: string | null
          credits_remaining?: number | null
          email?: string
          id?: string
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      search_history: {
        Row: {
          id: number
          location: string | null
          search_query: string | null
          timestamp: string | null
          user_id: string | null
        }
        Insert: {
          id?: number
          location?: string | null
          search_query?: string | null
          timestamp?: string | null
          user_id?: string | null
        }
        Update: {
          id?: number
          location?: string | null
          search_query?: string | null
          timestamp?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "search_history_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      settings: {
        Row: {
          cost_per_search: number | null
          id: number
        }
        Insert: {
          cost_per_search?: number | null
          id?: number
        }
        Update: {
          cost_per_search?: number | null
          id?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

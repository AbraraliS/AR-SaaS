// TODO: Generate real types using Supabase CLI
// supabase gen types typescript --project-id abcdef > types/database.ts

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
      restaurants: {
        Row: {
          id: string
          slug: string
          name: string
          theme_color: string | null
          owner_id: string
          created_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          theme_color?: string | null
          owner_id: string
          created_at?: string
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          theme_color?: string | null
          owner_id?: string
          created_at?: string
        }
      }
      menu_items: {
        Row: {
          id: string
          restaurant_id: string
          name: string
          description: string | null
          price: number
          category: string | null
          status: 'draft' | 'pending_3d' | 'live' | 'hidden' | 'sold_out'
          photo_url: string | null
          model_url: string | null
          view_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          name: string
          description?: string | null
          price: number
          category?: string | null
          status?: 'draft' | 'pending_3d' | 'live' | 'hidden' | 'sold_out'
          photo_url?: string | null
          model_url?: string | null
          view_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          name?: string
          description?: string | null
          price?: number
          category?: string | null
          status?: 'draft' | 'pending_3d' | 'live' | 'hidden' | 'sold_out'
          photo_url?: string | null
          model_url?: string | null
          view_count?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

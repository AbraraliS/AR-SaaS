import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'

// Note: This must only be used in server environments (e.g. /api/admin/*)
export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  )
}

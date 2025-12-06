'use client'

import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { Database } from '@/types/supabase'

export default function AuthForm() {
  const supabase = createSupabaseBrowserClient()

  return (
    <Auth
      supabaseClient={supabase}
      view="sign_in"
      appearance={{ theme: ThemeSupa }}
      theme="dark"
      showLinks={false}
      providers={[]}
      redirectTo={`${location.origin}/auth/callback`}
    />
  )
}

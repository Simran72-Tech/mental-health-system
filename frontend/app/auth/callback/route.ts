import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabaseClient'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    await supabase.auth.exchangeCodeForSession(code)
    
    // Get user data and redirect based on role
    const { data: { user } } = await supabase.auth.getUser()
    
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()
      
      const userRole = profile?.role || 'student'
      
      switch (userRole) {
        case 'counsellor':
          return NextResponse.redirect(new URL('/counsellor-dashboard', requestUrl.origin))
        case 'admin':
          return NextResponse.redirect(new URL('/admin-dashboard', requestUrl.origin)) // Create if needed
        case 'student':
        default:
          return NextResponse.redirect(new URL('/dashboard', requestUrl.origin))
      }
    }
  }

  return NextResponse.redirect(new URL('/auth/sign-in', requestUrl.origin))
}
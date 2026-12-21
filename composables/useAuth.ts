import { ref } from 'vue'
import type { User } from '@supabase/supabase-js'
import { useSupabase } from '~/composables/useSupabase'
import { useEndureStore } from '~/composables/useEndureStore'

export interface AuthProfile {
  id: string
  full_name: string
  role: 'coach' | 'client'
  client_code?: string
  phone_number?: string
  coaching_duration?: '3 Months' | '6 Months' | '12 Months'
  health_status?: 'not_submitted' | 'pending' | 'review_required' | 'cleared'
}

const authUser = ref<User | null>(null)
const authProfile = ref<AuthProfile | null>(null)
const authLoading = ref(false)
const authInitialized = ref(false)
let listenerBound = false

export const useAuth = () => {
  const { supabase, isConfigured } = useSupabase()
  const store = useEndureStore()

  const loadUserProfile = async (user: User | null) => {
    if (!supabase || !user) {
      authProfile.value = null
      return null
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, role, client_code, phone_number, coaching_duration, health_status')
      .eq('id', user.id)
      .maybeSingle()

    if (error) {
      console.warn('[EndureAuth] Could not fetch profile:', error.message)
      return null
    }

    if (data) {
      authProfile.value = data as AuthProfile
      store.switchRole(data.role === 'coach' ? 'coach' : 'client')
      return authProfile.value
    }

    // Fallback if profile row hasn't been created yet
    authProfile.value = {
      id: user.id,
      full_name: user.email?.split('@')[0] || 'Endure Member',
      role: 'client'
    }
    store.switchRole('client')
    return authProfile.value
  }

  const initAuth = async () => {
    if (!isConfigured || !supabase) {
      authInitialized.value = true
      return null
    }

    if (!listenerBound && typeof window !== 'undefined') {
      listenerBound = true
      supabase.auth.onAuthStateChange(async (_event, session) => {
        authUser.value = session?.user ?? null
        await loadUserProfile(authUser.value)
      })
    }

    if (authInitialized.value && authUser.value) {
      return authUser.value
    }

    authLoading.value = true
    try {
      // getUser() validates the JWT with Supabase Auth server
      const { data, error } = await supabase.auth.getUser()
      if (error || !data.user) {
        authUser.value = null
        authProfile.value = null
      } else {
        authUser.value = data.user
        await loadUserProfile(data.user)
      }
    } finally {
      authLoading.value = false
      authInitialized.value = true
    }

    return authUser.value
  }

  const signInWithEmail = async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase is not configured in .env')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    authUser.value = data.user
    await loadUserProfile(data.user)
    return data
  }

  const signUpWithEmail = async (email: string, password: string, fullName: string) => {
    if (!supabase) throw new Error('Supabase is not configured in .env')
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName.trim() }
      }
    })
    if (error) throw error
    if (data.user && data.session) {
      authUser.value = data.user
      await loadUserProfile(data.user)
    }
    return data
  }

  const signInWithMagicLink = async (email: string) => {
    if (!supabase) throw new Error('Supabase is not configured in .env')
    const redirectTo = typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined
    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo }
    })
    if (error) throw error
    return data
  }

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    authUser.value = null
    authProfile.value = null
    return navigateTo('/login')
  }

  return {
    isConfigured,
    authUser,
    authProfile,
    authLoading,
    authInitialized,
    initAuth,
    signInWithEmail,
    signUpWithEmail,
    signInWithMagicLink,
    signOut
  }
}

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
      .select('id, full_name, role, client_code, phone_number, coaching_duration, program_start_date, program_end_date, health_status, client_status, payment_status, weekly_checkin_status, monthly_review_status, target_calories, target_protein, target_carbs, target_fat, target_daily_steps, weekly_training_schedule, injuries_notes')
      .eq('id', user.id)
      .maybeSingle()

    if (error) {
      console.warn('[EndureAuth] Could not fetch profile:', error.message)
      store.syncAuthenticatedUser(user, null)
      return null
    }

    if (data) {
      authProfile.value = data as AuthProfile
      let coachClients: any[] | undefined = undefined
      if (data.role === 'coach') {
        const { data: realClients } = await supabase
          .from('profiles')
          .select('*')
          .eq('role', 'client')
          .order('created_at', { ascending: false })
        coachClients = realClients || []
      }
      store.syncAuthenticatedUser(user, data as any, coachClients)
      return authProfile.value
    }

    // Fallback if profile row hasn't been created yet
    authProfile.value = {
      id: user.id,
      full_name: user.email?.split('@')[0] || 'Endure Member',
      role: 'client'
    }
    store.syncAuthenticatedUser(user, authProfile.value)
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

  const markOnboardingCompleteInSupabase = async (
    assessment: any,
    screening: any,
    computedStatus: 'pending' | 'review_required'
  ) => {
    if (!supabase || !authUser.value) return
    const uid = authUser.value.id

    try {
      await supabase.from('client_assessments').upsert(
        {
          client_id: uid,
          personal_info: assessment.personal,
          lifestyle_info: assessment.lifestyle,
          nutrition_info: assessment.nutrition,
          fitness_info: assessment.fitness,
          sleep_recovery_info: assessment.sleep_recovery,
          health_and_goals_info: assessment.health_and_goals,
          has_health_flags: assessment.has_health_flags,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'client_id' }
      )

      await supabase.from('health_screenings').upsert(
        {
          client_id: uid,
          parq_answers: screening.parq_answers,
          parq_flagged: screening.parq_flagged,
          health_details: screening.health_details,
          acknowledgements: screening.acknowledgements,
          consent_coaching_data: screening.consents.coaching_data,
          consent_health_records: screening.consents.health_records,
          consent_private_photos: screening.consents.private_progress_photos,
          consent_marketing_photos: screening.consents.marketing_photos_optional,
          clearance_status: computedStatus
        },
        { onConflict: 'client_id' }
      )

      await supabase
        .from('profiles')
        .update({
          full_name: assessment.personal.full_name?.trim() || authProfile.value?.full_name,
          phone_number: assessment.personal.phone?.trim() || null,
          coaching_duration: assessment.health_and_goals.preferred_duration,
          health_status: computedStatus
        })
        .eq('id', uid)

      if (authProfile.value) {
        authProfile.value.health_status = computedStatus
        authProfile.value.coaching_duration = assessment.health_and_goals.preferred_duration
        if (assessment.personal.full_name?.trim()) {
          authProfile.value.full_name = assessment.personal.full_name.trim()
        }
      }
    } catch (err) {
      console.warn('[EndureAuth] Supabase onboarding sync warning:', err)
    }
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
    signOut,
    markOnboardingCompleteInSupabase
  }
}

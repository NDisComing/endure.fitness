import { useAuth } from '~/composables/useAuth'
import { useEndureStore } from '~/composables/useEndureStore'

export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuth()
  const store = useEndureStore()

  // Live Supabase Auth when .env keys are configured
  if (auth.isConfigured) {
    if (import.meta.server) return

    const user = await auth.initAuth()
    if (!user) {
      return navigateTo({
        path: '/login',
        query: { redirect: to.fullPath }
      })
    }

    const userRole = auth.authProfile.value?.role || 'client'

    // Protect /coach routes from non-coach accounts
    if (to.path.startsWith('/coach') && userRole !== 'coach') {
      return navigateTo('/client')
    }

    // First-time client login gate: redirect to luxury onboarding until Form 01 + 02 are completed
    const healthStatus = auth.authProfile.value?.health_status || store.activeClient.value?.health_status || 'not_submitted'
    if (
      userRole === 'client' &&
      healthStatus === 'not_submitted' &&
      to.path.startsWith('/client') &&
      to.path !== '/client/onboarding'
    ) {
      return navigateTo('/client/onboarding')
    }
    return
  }

  // Fallback for local demo mode before .env is configured
  if (!store.currentUser.value) {
    return navigateTo('/')
  }
})

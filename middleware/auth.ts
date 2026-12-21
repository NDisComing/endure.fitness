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

    // Protect /coach routes from non-coach accounts
    const userRole = auth.authProfile.value?.role || 'client'
    if (to.path.startsWith('/coach') && userRole !== 'coach') {
      return navigateTo('/client')
    }
    return
  }

  // Fallback for local demo mode before .env is configured
  if (!store.currentUser.value) {
    return navigateTo('/')
  }
})

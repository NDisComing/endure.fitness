import { useAuth } from '~/composables/useAuth'
import { useEndureStore } from '~/composables/useEndureStore'

export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuth()
  const store = useEndureStore()

  if (to.path === '/dashboard') {
    if (auth.isConfigured && import.meta.client) {
      await auth.initAuth()
      const role = auth.authProfile.value?.role || 'client'
      return navigateTo(role === 'coach' ? '/coach' : '/client')
    }

    if (store.currentRole.value === 'coach') {
      return navigateTo('/coach')
    } else {
      return navigateTo('/client')
    }
  }
})

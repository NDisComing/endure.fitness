<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuth } from '~/composables/useAuth'

definePageMeta({
  layout: false
})

useHead({
  title: 'Sign In | Endure Fitness Online PT'
})

const auth = useAuth()
const route = useRoute()
const router = useRouter()

const mode = ref<'signin' | 'signup' | 'magic'>('signin')
const fullName = ref('')
const email = ref('')
const password = ref('')
const submitting = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

onMounted(async () => {
  // Pre-fill from /assessment marketing funnel CTA
  if (route.query.mode === 'signup') mode.value = 'signup'
  if (typeof route.query.email === 'string' && route.query.email) email.value = route.query.email
  if (typeof route.query.name === 'string' && route.query.name) fullName.value = route.query.name

  if (auth.isConfigured) {
    const user = await auth.initAuth()
    if (user) {
      const target = (route.query.redirect as string) || '/dashboard'
      router.replace(target)
    }
  }
})

const handleSubmit = async () => {
  errorMsg.value = ''
  successMsg.value = ''

  if (!email.value.trim()) {
    errorMsg.value = 'Please enter your email address.'
    return
  }

  submitting.value = true
  try {
    if (mode.value === 'signin') {
      if (!password.value) {
        errorMsg.value = 'Please enter your password.'
        return
      }
      await auth.signInWithEmail(email.value.trim(), password.value)
      const target = (route.query.redirect as string) || '/dashboard'
      await router.push(target)
    } else if (mode.value === 'signup') {
      if (!fullName.value.trim() || password.value.length < 6) {
        errorMsg.value = 'Please enter your full name and a password of at least 6 characters.'
        return
      }
      const res = await auth.signUpWithEmail(email.value.trim(), password.value, fullName.value.trim())
      if (res.session) {
        await router.push('/client/onboarding')
      } else {
        successMsg.value = 'Account created! Please check your email inbox to confirm your account, then sign in.'
        mode.value = 'signin'
      }
    } else {
      await auth.signInWithMagicLink(email.value.trim())
      successMsg.value = 'Magic login link sent! Open your email on this phone to sign in instantly.'
    }
  } catch (err: any) {
    errorMsg.value = err?.message || 'Authentication failed. Please check your details and try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-brand-dark text-brand-charcoal flex flex-col items-center justify-center p-4">
    <div class="w-full max-w-sm space-y-5">
      <!-- Brand Header -->
      <div class="text-center space-y-2">
        <img
          src="/images/ef-logo-dark.svg"
          alt="Endure Fitness"
          class="w-16 h-16 rounded-2xl mx-auto shadow-md border border-brand-charcoal/10"
        />
        <div>
          <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">Endure Fitness Online PT</span>
          <h1 class="font-heading font-black text-3xl uppercase tracking-tight text-brand-charcoal">
            {{ mode === 'signin' ? 'Welcome Back' : mode === 'signup' ? 'Join EndurePT' : 'Magic Link Login' }}
          </h1>
          <p class="text-xs text-brand-muted mt-0.5">
            Access your coaching portal, workouts & check-ins
          </p>
        </div>
      </div>

      <!-- Mode Switcher -->
      <div class="grid grid-cols-3 gap-1 bg-brand-gray p-1 rounded-2xl border border-brand-charcoal/10 text-[11px] font-bold">
        <button
          type="button"
          @click="mode = 'signin'; errorMsg = ''; successMsg = ''"
          class="py-2 rounded-xl transition-all"
          :class="mode === 'signin' ? 'bg-brand-earth text-white shadow-sm' : 'text-brand-charcoal/70'"
        >
          Sign In
        </button>
        <button
          type="button"
          @click="mode = 'signup'; errorMsg = ''; successMsg = ''"
          class="py-2 rounded-xl transition-all"
          :class="mode === 'signup' ? 'bg-brand-earth text-white shadow-sm' : 'text-brand-charcoal/70'"
        >
          Sign Up
        </button>
        <button
          type="button"
          @click="mode = 'magic'; errorMsg = ''; successMsg = ''"
          class="py-2 rounded-xl transition-all"
          :class="mode === 'magic' ? 'bg-brand-earth text-white shadow-sm' : 'text-brand-charcoal/70'"
        >
          Magic Link
        </button>
      </div>

      <!-- Auth Card -->
      <form
        @submit.prevent="handleSubmit"
        class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 shadow-md space-y-4"
      >
        <div v-if="!auth.isConfigured" class="p-3 bg-amber-50 border border-amber-300 rounded-2xl text-[11px] text-amber-900">
          <strong>Supabase keys not detected yet:</strong> Add <code>SUPABASE_URL</code> and <code>SUPABASE_PUBLISHABLE_KEY</code> to <code>.env</code>.
        </div>

        <div v-if="errorMsg" class="p-3 bg-red-50 border border-red-300 text-red-800 rounded-2xl text-xs font-medium">
          {{ errorMsg }}
        </div>

        <div v-if="successMsg" class="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl text-xs font-medium">
          {{ successMsg }}
        </div>

        <div v-if="mode === 'signup'">
          <label class="block text-[11px] font-bold text-brand-charcoal/80 mb-1">Full Name</label>
          <input
            v-model="fullName"
            type="text"
            autocomplete="name"
            placeholder="e.g. Alex Tan"
            class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3.5 py-2.5 text-xs text-brand-charcoal focus:outline-none focus:border-brand-accent"
          />
        </div>

        <div>
          <label class="block text-[11px] font-bold text-brand-charcoal/80 mb-1">Email Address</label>
          <input
            v-model="email"
            type="email"
            autocomplete="email"
            placeholder="you@email.com"
            class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3.5 py-2.5 text-xs text-brand-charcoal focus:outline-none focus:border-brand-accent"
          />
        </div>

        <div v-if="mode !== 'magic'">
          <label class="block text-[11px] font-bold text-brand-charcoal/80 mb-1">Password</label>
          <input
            v-model="password"
            type="password"
            :autocomplete="mode === 'signin' ? 'current-password' : 'new-password'"
            placeholder="••••••••"
            class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3.5 py-2.5 text-xs text-brand-charcoal focus:outline-none focus:border-brand-accent"
          />
        </div>

        <button
          type="submit"
          :disabled="submitting || !auth.isConfigured"
          class="w-full bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-sm uppercase tracking-wider py-3.5 rounded-2xl shadow-md transition-all disabled:opacity-45"
        >
          {{ submitting
            ? 'Please wait...'
            : mode === 'signin'
              ? 'Sign In'
              : mode === 'signup'
                ? 'Create Client Account'
                : 'Send Magic Login Link' }}
        </button>
      </form>

      <!-- Footer Links -->
      <div class="text-center space-y-2 text-xs text-brand-muted">
        <NuxtLink v-if="!auth.isConfigured" to="/client" class="block font-bold text-brand-accent hover:underline">
          Continue in Local Demo Mode →
        </NuxtLink>
        <NuxtLink to="/" class="inline-block hover:text-brand-charcoal">
          ← Back to Endure Fitness Home
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

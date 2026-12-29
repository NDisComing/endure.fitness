<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useEndureStore } from '~/composables/useEndureStore'
import { useAuth } from '~/composables/useAuth'

const route = useRoute()
const router = useRouter()
const store = useEndureStore()
const auth = useAuth()

const showInstallBanner = ref(false)
const showIosGuideModal = ref(false)
const deferredPrompt = ref<any>(null)
const isInstalled = ref(false)
const isIos = ref(false)

onMounted(() => {
  // Check if launched in standalone mode (already installed PWA)
  if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true) {
    isInstalled.value = true
    return
  }

  const dismissed = localStorage.getItem('endure_pwa_banner_dismissed') === '1'
  const ua = window.navigator.userAgent
  isIos.value = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

  if (isIos.value && !dismissed) {
    showInstallBanner.value = true
  }

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault()
    deferredPrompt.value = e
    if (!isInstalled.value && !dismissed) {
      showInstallBanner.value = true
    }
  })

  window.addEventListener('appinstalled', () => {
    isInstalled.value = true
    showInstallBanner.value = false
    deferredPrompt.value = null
  })
})

const dismissInstallBanner = () => {
  showInstallBanner.value = false
  localStorage.setItem('endure_pwa_banner_dismissed', '1')
}

const installPwa = async () => {
  if (deferredPrompt.value) {
    deferredPrompt.value.prompt()
    const choice = await deferredPrompt.value.userChoice
    if (choice.outcome === 'accepted') {
      showInstallBanner.value = false
      isInstalled.value = true
    }
    deferredPrompt.value = null
  } else {
    showIosGuideModal.value = true
  }
}

const navTabs = [
  { name: 'Today', path: '/client', icon: 'ph:lightning-fill' },
  { name: 'AI Meals', path: '/client/food', icon: 'ph:camera-fill', highlight: true },
  { name: 'Workouts', path: '/client/workouts', icon: 'ph:barbell-fill' },
  { name: 'Progress', path: '/client/metrics', icon: 'ph:chart-line-up-fill' }
]

const switchToCoach = () => {
  store.switchRole('coach')
  router.push('/coach')
}
</script>

<template>
  <div class="min-h-screen bg-brand-dark text-brand-charcoal font-sans flex flex-col selection:bg-brand-accent selection:text-white">
    <!-- Top Client Bar -->
    <header class="sticky top-0 z-40 bg-brand-gray/90 backdrop-blur-md border-b border-brand-charcoal/10 px-4 py-3">
      <div class="max-w-md mx-auto flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="relative">
            <img
              v-if="store.currentUser.value?.avatar_url"
              :src="store.currentUser.value.avatar_url"
              :alt="store.currentUser.value.full_name"
              class="w-10 h-10 rounded-full object-cover border-2 border-brand-accent shadow-[0_0_10px_rgba(34,57,111,0.35)]"
            />
            <div
              v-else
              class="w-10 h-10 rounded-full bg-brand-earth text-brand-sand font-heading font-black text-sm flex items-center justify-center border-2 border-brand-accent shadow-sm uppercase"
            >
              {{ (store.currentUser.value?.full_name || 'EF').split(' ').map((p: string) => p[0]).join('').slice(0, 2) }}
            </div>
            <span class="absolute bottom-0 right-0 w-2.5 h-2.5 bg-brand-accent rounded-full ring-2 ring-brand-gray"></span>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h2 class="font-heading font-bold text-sm tracking-tight text-brand-charcoal">{{ store.currentUser.value?.full_name || 'Endure Member' }}</h2>
              <span class="bg-brand-accent/20 text-brand-accent text-[10px] font-bold px-1.5 py-0.5 rounded uppercase">
                {{ store.isDemoAccount.value ? 'Demo' : 'Online PT' }}
              </span>
            </div>
            <p class="text-xs text-brand-charcoal/65 truncate max-w-[170px]">
              Coach: Yondy (FITM L2)
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <!-- Install App Icon Button (when not yet added to home screen) -->
          <button
            v-if="!isInstalled"
            @click="installPwa"
            class="text-[11px] font-bold bg-brand-accent/10 hover:bg-brand-accent hover:text-white text-brand-accent px-2.5 py-1.5 rounded-lg border border-brand-accent/25 transition-all flex items-center gap-1 active:scale-95"
            title="Add EndurePT to Home Screen"
          >
            <Icon name="ph:device-mobile-bold" class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">App</span>
          </button>

          <!-- Role Switcher (Demo Mode or Coach Account) -->
          <button 
            v-if="!auth.isConfigured || auth.authProfile.value?.role === 'coach'"
            @click="switchToCoach"
            class="text-[11px] font-bold bg-brand-dark hover:bg-brand-charcoal/5 text-brand-charcoal px-2.5 py-1.5 rounded-lg border border-brand-charcoal/15 transition-all flex items-center gap-1 active:scale-95 shadow-sm"
            title="Switch to Coach Portal"
          >
            <Icon name="ph:arrows-clockwise-bold" class="w-3.5 h-3.5 text-brand-accent" />
            <span class="hidden sm:inline">PT</span> View
          </button>

          <!-- Sign Out (Live Supabase Auth) -->
          <button
            v-if="auth.authUser.value"
            @click="auth.signOut()"
            class="text-[11px] font-bold bg-brand-dark hover:bg-red-50 hover:text-red-700 text-brand-charcoal/75 px-2.5 py-1.5 rounded-lg border border-brand-charcoal/15 transition-all flex items-center gap-1 active:scale-95"
            title="Sign Out"
          >
            <Icon name="ph:sign-out-bold" class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>

    <!-- PWA Installation Banner -->
    <div 
      v-if="showInstallBanner && !isInstalled"
      class="bg-gradient-to-r from-brand-sand to-brand-cream border-b border-brand-accent/30 px-4 py-2.5 animate-fade-in-up"
    >
      <div class="max-w-md mx-auto flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 text-xs text-brand-charcoal">
          <div class="w-8 h-8 rounded-lg bg-brand-accent/15 border border-brand-accent/40 flex items-center justify-center shrink-0">
            <Icon name="ph:download-simple-bold" class="w-4 h-4 text-brand-accent" />
          </div>
          <div>
            <p class="font-bold text-brand-charcoal leading-tight">Add EndurePT to Home Screen</p>
            <p class="text-[11px] text-brand-charcoal/70">
              {{ isIos ? 'Works like an iPhone app — no App Store needed' : 'Install for fast full-screen mobile access' }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button 
            @click="installPwa"
            class="bg-brand-earth text-white font-heading font-black text-xs px-3 py-1.5 rounded-md hover:bg-brand-accent transition-all shadow-sm whitespace-nowrap"
          >
            {{ isIos ? 'How To' : 'Install' }}
          </button>
          <button 
            @click="dismissInstallBanner"
            class="text-brand-charcoal/60 hover:text-brand-charcoal p-1"
            aria-label="Dismiss install banner"
          >
            <Icon name="ph:x-bold" class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- iOS / Manual Add to Home Screen Modal -->
    <div v-if="showIosGuideModal" class="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div class="fixed inset-0 bg-black/60 backdrop-blur-sm" @click="showIosGuideModal = false"></div>
      <div class="relative w-full max-w-sm bg-brand-cream border border-brand-charcoal/15 rounded-3xl p-5 shadow-2xl z-10 space-y-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <img src="/images/ef-logo-dark.svg" alt="EndurePT" class="w-10 h-10 rounded-xl border border-brand-charcoal/10 shadow-sm" />
            <div>
              <h3 class="font-heading font-black text-lg text-brand-charcoal leading-tight">Add to Home Screen</h3>
              <p class="text-[11px] text-brand-muted">Use EndurePT like a native mobile app</p>
            </div>
          </div>
          <button @click="showIosGuideModal = false" class="text-brand-charcoal/60 hover:text-brand-charcoal p-1">
            <Icon name="ph:x-bold" class="w-4 h-4" />
          </button>
        </div>

        <ol class="space-y-3 text-xs text-brand-charcoal">
          <li class="flex items-start gap-3 bg-brand-dark p-3 rounded-2xl border border-brand-charcoal/10">
            <span class="w-6 h-6 rounded-full bg-brand-earth text-white font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
            <div>
              <p class="font-bold">Tap the Share / Menu button</p>
              <p class="text-brand-muted text-[11px] mt-0.5">
                On iPhone Safari, tap <span class="font-bold text-brand-charcoal">Share</span> at the bottom bar. On Android Chrome, tap the <span class="font-bold text-brand-charcoal">⋮</span> menu.
              </p>
            </div>
          </li>
          <li class="flex items-start gap-3 bg-brand-dark p-3 rounded-2xl border border-brand-charcoal/10">
            <span class="w-6 h-6 rounded-full bg-brand-earth text-white font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
            <div>
              <p class="font-bold">Select "Add to Home Screen"</p>
              <p class="text-brand-muted text-[11px] mt-0.5">
                Tap <span class="font-bold text-brand-charcoal">Add</span> in the top-right corner — EndurePT will appear right on your home screen.
              </p>
            </div>
          </li>
        </ol>

        <button
          @click="showIosGuideModal = false"
          class="w-full bg-brand-earth text-white font-heading font-black text-sm uppercase tracking-wider py-2.5 rounded-xl hover:bg-brand-accent transition-colors"
        >
          Got It
        </button>
      </div>
    </div>

    <!-- Main Mobile Content Area -->
    <main class="flex-grow max-w-md mx-auto w-full px-4 pt-4 pb-28">
      <slot />
    </main>

    <!-- Bottom Floating PWA Navigation Bar -->
    <nav class="fixed bottom-0 left-0 right-0 z-40 bg-brand-gray/95 backdrop-blur-xl border-t border-brand-charcoal/10 pb-safe shadow-lg">
      <div class="max-w-md mx-auto flex items-center justify-around py-2 px-3">
        <NuxtLink
          v-for="tab in navTabs"
          :key="tab.path"
          :to="tab.path"
          class="flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all relative group"
          :class="route.path === tab.path ? 'text-brand-accent' : 'text-brand-charcoal/60 hover:text-brand-charcoal'"
        >
          <!-- Special highlight styling for AI food scanner camera -->
          <div 
            v-if="tab.highlight"
            class="w-11 h-11 -mt-5 rounded-full flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110"
            :class="route.path === tab.path ? 'bg-brand-accent text-white shadow-[0_4px_15px_rgba(250,129,18,0.5)]' : 'bg-brand-accent/20 border border-brand-accent text-brand-accent'"
          >
            <Icon :name="tab.icon" class="w-6 h-6" />
          </div>

          <Icon 
            v-else
            :name="tab.icon" 
            class="w-6 h-6 transition-transform duration-200 group-active:scale-90" 
          />

          <span 
            class="text-[10px] font-bold tracking-tight mt-1"
            :class="tab.highlight && '-mt-0.5'"
          >
            {{ tab.name }}
          </span>

          <!-- Active dot indicator -->
          <span 
            v-if="route.path === tab.path && !tab.highlight" 
            class="w-1.5 h-1.5 bg-brand-accent rounded-full absolute -bottom-0.5"
          ></span>
        </NuxtLink>
      </div>
    </nav>
  </div>
</template>

<style scoped>
.pb-safe {
  padding-bottom: env(safe-area-inset-bottom, 0.75rem);
}
</style>

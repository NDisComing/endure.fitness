<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePageMeta({
  layout: false
})

useHead({
  title: 'Install EndurePT App | Endure Fitness Online PT',
  meta: [
    { name: 'description', content: 'Add Endure Fitness Online PT to your iPhone or Android Home Screen for full-screen mobile coaching.' }
  ]
})

const router = useRouter()

const isStandalone = ref(false)
const isIos = ref(false)
const isAndroid = ref(false)
const isInAppBrowser = ref(false)
const deferredPrompt = ref<any>(null)
const installStatus = ref<'idle' | 'installing' | 'installed'>('idle')
const copied = ref(false)

onMounted(() => {
  const ua = window.navigator.userAgent || ''

  // Check if already running as an installed Home Screen Web App
  if (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  ) {
    isStandalone.value = true
    router.replace('/dashboard')
    return
  }

  isIos.value = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  isAndroid.value = /Android/i.test(ua)

  // Detect common social/messaging in-app browsers (WhatsApp, IG, FB, TikTok, WeChat, LINE)
  isInAppBrowser.value = /FBAN|FBAV|Instagram|WhatsApp|Line\/|MicroMessenger|BytedanceWebview|TikTok/i.test(ua)

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault()
    deferredPrompt.value = e
  })

  window.addEventListener('appinstalled', () => {
    installStatus.value = 'installed'
    deferredPrompt.value = null
  })
})

const triggerAndroidInstall = async () => {
  if (!deferredPrompt.value) return
  installStatus.value = 'installing'
  deferredPrompt.value.prompt()
  const choice = await deferredPrompt.value.userChoice
  if (choice.outcome === 'accepted') {
    installStatus.value = 'installed'
  } else {
    installStatus.value = 'idle'
  }
  deferredPrompt.value = null
}

const copyInstallLink = async () => {
  if (typeof window === 'undefined') return
  try {
    await navigator.clipboard.writeText(window.location.href)
    copied.value = true
    setTimeout(() => (copied.value = false), 2500)
  } catch {
    // ignore clipboard errors
  }
}
</script>

<template>
  <div class="min-h-screen bg-brand-dark text-brand-charcoal flex flex-col items-center justify-between px-4 py-8">
    <div class="w-full max-w-sm space-y-5">
      <!-- App Identity Card -->
      <div class="text-center space-y-3">
        <img
          src="/images/ef-logo-dark.svg"
          alt="EndurePT"
          class="w-20 h-20 rounded-3xl mx-auto shadow-lg border border-brand-charcoal/10"
        />
        <div>
          <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">
            Endure Fitness Online PT
          </span>
          <h1 class="font-heading font-black text-3xl uppercase tracking-tight text-brand-charcoal mt-0.5">
            Install EndurePT App
          </h1>
          <p class="text-xs text-brand-muted mt-1 leading-relaxed">
            Save directly to your Home Screen for full-screen workouts, AI meal scanning & weekly check-ins — no App Store needed.
          </p>
        </div>
      </div>

      <!-- In-App Browser Warning (WhatsApp / IG / FB / etc.) -->
      <div
        v-if="isInAppBrowser"
        class="p-4 bg-amber-50 border-2 border-amber-400 rounded-3xl text-xs text-amber-950 space-y-1.5 shadow-sm"
      >
        <p class="font-bold flex items-center gap-1.5">
          <Icon name="ph:warning-circle-fill" class="w-4 h-4 text-amber-600 shrink-0" />
          Open in {{ isIos ? 'Safari' : 'Chrome' }} First
        </p>
        <p class="text-[11px] leading-relaxed">
          You opened this link inside a messaging app. Tap the
          <strong>{{ isIos ? 'Compass / Safari icon' : '⋮ menu → Open in Chrome' }}</strong>
          first so you can add EndurePT to your Home Screen.
        </p>
      </div>

      <!-- Installed Confirmation -->
      <div
        v-if="installStatus === 'installed'"
        class="bg-emerald-50 border border-emerald-300 rounded-3xl p-5 text-center space-y-3"
      >
        <Icon name="ph:check-circle-fill" class="w-10 h-10 text-emerald-600 mx-auto" />
        <div>
          <h2 class="font-heading font-black text-lg text-emerald-900 uppercase">EndurePT Installed!</h2>
          <p class="text-xs text-emerald-800 mt-0.5">
            You can now open <strong>EndurePT</strong> directly from your Home Screen.
          </p>
        </div>
        <NuxtLink
          to="/login"
          class="block w-full bg-brand-earth text-white font-heading font-black text-xs uppercase tracking-wider py-3 rounded-xl"
        >
          Open Portal Now
        </NuxtLink>
      </div>

      <!-- ANDROID 1-TAP INSTALL -->
      <div
        v-else-if="isAndroid || deferredPrompt"
        class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 shadow-md space-y-4"
      >
        <button
          v-if="deferredPrompt"
          @click="triggerAndroidInstall"
          class="w-full bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-sm uppercase tracking-wider py-4 rounded-2xl shadow-md transition-all active:scale-98 flex items-center justify-center gap-2"
        >
          <Icon name="ph:download-simple-bold" class="w-5 h-5" />
          <span>Install EndurePT App (1-Tap)</span>
        </button>

        <div v-else class="space-y-3 text-xs">
          <p class="font-heading font-bold text-sm uppercase text-brand-charcoal">Android Chrome Install (2 Steps)</p>
          <div class="flex items-start gap-3 bg-brand-dark p-3 rounded-2xl">
            <span class="w-6 h-6 rounded-full bg-brand-earth text-white font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
            <p>Tap the <strong>⋮ Menu</strong> button in the top-right corner of Chrome.</p>
          </div>
          <div class="flex items-start gap-3 bg-brand-dark p-3 rounded-2xl">
            <span class="w-6 h-6 rounded-full bg-brand-earth text-white font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
            <p>Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong> → <strong>Install</strong>.</p>
          </div>
        </div>
      </div>

      <!-- IPHONE SAFARI GUIDE -->
      <div
        v-else
        class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 shadow-md space-y-3.5"
      >
        <div class="flex items-center justify-between">
          <h2 class="font-heading font-black text-base uppercase text-brand-charcoal">
            iPhone / iPad Quick Install
          </h2>
          <span class="text-[10px] font-bold bg-brand-accent/15 text-brand-accent px-2 py-0.5 rounded-full">
            Safari · 10 sec
          </span>
        </div>

        <ol class="space-y-2.5 text-xs text-brand-charcoal">
          <li class="flex items-start gap-3 bg-brand-dark p-3 rounded-2xl border border-brand-charcoal/10">
            <span class="w-6 h-6 rounded-full bg-brand-earth text-white font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
            <div>
              <p class="font-bold">Tap the Share button below</p>
              <p class="text-[11px] text-brand-muted mt-0.5">Look for the square with an upward arrow in Safari's bottom bar.</p>
            </div>
          </li>

          <li class="flex items-start gap-3 bg-brand-dark p-3 rounded-2xl border border-brand-charcoal/10">
            <span class="w-6 h-6 rounded-full bg-brand-earth text-white font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
            <div>
              <p class="font-bold">Tap "Add to Home Screen"</p>
              <p class="text-[11px] text-brand-muted mt-0.5">Keep <strong>"Open as Web App"</strong> switched ON, then tap <strong>Add</strong>.</p>
            </div>
          </li>

          <li class="flex items-start gap-3 bg-brand-dark p-3 rounded-2xl border border-brand-charcoal/10">
            <span class="w-6 h-6 rounded-full bg-brand-earth text-white font-bold flex items-center justify-center shrink-0 text-[11px]">3</span>
            <div>
              <p class="font-bold">Open EndurePT from Home Screen</p>
              <p class="text-[11px] text-brand-muted mt-0.5">Sign in once and enjoy full-screen coaching with no browser bars.</p>
            </div>
          </li>
        </ol>
      </div>

      <!-- Quick Actions -->
      <div class="space-y-2.5">
        <NuxtLink
          to="/login"
          class="block w-full text-center bg-brand-cream hover:bg-brand-charcoal/5 border border-brand-charcoal/15 text-brand-charcoal font-bold text-xs py-3 rounded-2xl transition-all"
        >
          Already installed? Sign In to Portal →
        </NuxtLink>

        <button
          type="button"
          @click="copyInstallLink"
          class="w-full text-center text-[11px] font-bold text-brand-accent hover:underline py-1"
        >
          {{ copied ? 'Install Link Copied ✓' : 'Copy This Install Link to Share' }}
        </button>
      </div>
    </div>

    <!-- Subtle Bouncing Arrow Pointing Toward iOS Safari Share Button -->
    <div v-if="isIos && !isInAppBrowser && !isStandalone" class="pt-4 text-center space-y-1 text-brand-accent animate-bounce">
      <p class="text-[10px] font-bold uppercase tracking-widest">Tap Share Below</p>
      <Icon name="ph:arrow-down-bold" class="w-5 h-5 mx-auto" />
    </div>
  </div>
</template>

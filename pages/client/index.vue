<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useEndureStore, type MealLog } from '~/composables/useEndureStore'
import { useAuth } from '~/composables/useAuth'
import { useSupabase } from '~/composables/useSupabase'
import MacroRings from '~/components/food/MacroRings.vue'
import CameraCaptureModal from '~/components/food/CameraCaptureModal.vue'
import MealReviewModal from '~/components/food/MealReviewModal.vue'
import MealScanningOverlay from '~/components/food/MealScanningOverlay.vue'

definePageMeta({
  layout: 'client',
  middleware: ['auth']
})

useHead({
  title: 'Client Dashboard | EndureFitness PWA Portal',
  meta: [
    { name: 'description', content: 'Track daily macro targets, upcoming PT sessions, and assigned workouts.' }
  ]
})

const store = useEndureStore()
const auth = useAuth()
const { supabase, isConfigured } = useSupabase()

// Stage 2: Active Coaching Program Phase & Roadmap
const showFullRoadmap = ref(false)
const programProgress = computed(() => store.getClientProgramProgress(store.activeClient.value))

// AI Scanner Modals
const showCamera = ref(false)
const isAnalyzing = ref(false)
const isSavingMeal = ref(false)
const showReview = ref(false)
const scannedImageUrl = ref('')
const scannedMealType = ref<'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'>('Lunch')
const initialParsedItems = ref<any[]>([])
const aiCoachTip = ref('')
const scanError = ref('')

const handlePhotoCaptured = async (payload: { imageBase64: string; mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' }) => {
  scannedImageUrl.value = payload.imageBase64
  scannedMealType.value = payload.mealType
  showCamera.value = false
  scanError.value = ''
  isAnalyzing.value = true

  try {
    const res: any = await $fetch('/api/ai/scan-food', {
      method: 'POST',
      body: {
        imageBase64: payload.imageBase64,
        mealType: payload.mealType,
        allowFallback: store.isDemoAccount.value
      }
    })

    if (res?.success && res?.data) {
      initialParsedItems.value = res.data.items || []
      aiCoachTip.value = res.data.coachTip || ''
      showReview.value = true
    } else {
      scanError.value = res?.error || 'Could not analyze meal photo. Please try again.'
    }
  } catch (err) {
    console.error('Error scanning food:', err)
    scanError.value = 'Could not analyze meal photo right now. Please try again.'
  } finally {
    isAnalyzing.value = false
  }
}

const handleMealSaved = async (payload: any) => {
  isSavingMeal.value = true
  try {
    let finalImageUrl = payload.image_url
    try {
      const uploadRes: any = await $fetch('/api/storage/upload-meal', {
        method: 'POST',
        body: {
          imageBase64: payload.image_url,
          userId: auth.authUser.value?.id || store.activeClientId.value
        }
      })
      if (uploadRes?.url) finalImageUrl = uploadRes.url
    } catch {
      // keep compressed inline fallback
    }

    const saved = store.addMeal({
      ...payload,
      image_url: finalImageUrl
    })

    if (isConfigured && supabase && auth.authUser.value && !store.isDemoAccount.value) {
      try {
        const { error: insertErr } = await supabase.from('meal_logs').insert({
          client_id: auth.authUser.value.id,
          image_url: finalImageUrl,
          meal_type: saved.meal_type,
          items: saved.items,
          total_calories: saved.total_calories,
          total_protein: saved.total_protein,
          total_carbs: saved.total_carbs,
          total_fat: saved.total_fat,
          coach_comment: saved.coach_comment,
          logged_at: saved.logged_at
        })
        if (insertErr) console.warn('Supabase meal_logs insert warning:', insertErr.message)
      } catch (dbErr) {
        console.warn('Supabase meal_logs error:', dbErr)
      }
    }

    showReview.value = false
  } finally {
    isSavingMeal.value = false
  }
}

// Countdown timer for next session
const countdownText = ref('')
let timer: any = null

const updateCountdown = () => {
  if (!store.nextSession.value) {
    countdownText.value = 'No upcoming sessions'
    return
  }
  const sessionTime = new Date(store.nextSession.value.start_time).getTime()
  const now = Date.now()
  const diff = sessionTime - now

  if (diff <= 0) {
    countdownText.value = 'In progress or completed'
    return
  }

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  countdownText.value = `${hours}h ${minutes}m away`
}

onMounted(async () => {
  updateCountdown()
  timer = setInterval(updateCountdown, 60000)

  if (isConfigured && supabase && auth.authUser.value && !store.isDemoAccount.value) {
    const { data, error } = await supabase
      .from('meal_logs')
      .select('*')
      .eq('client_id', auth.authUser.value.id)
      .order('logged_at', { ascending: false })
    if (!error && data && data.length > 0) {
      store.setMealLogs(data as MealLog[])
    }
  }
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

// Cancellation check
const cancelWarning = ref('')
const handleCancelSession = () => {
  if (!store.nextSession.value) return
  const check = store.canCancelOrReschedule(store.nextSession.value.start_time)
  if (!check.allowed) {
    cancelWarning.value = check.reason || 'Sessions locked 12 hours prior to start.'
    setTimeout(() => cancelWarning.value = '', 6000)
    return
  }
  if (confirm('Are you sure you want to cancel this session?')) {
    store.cancelBooking(store.nextSession.value.id)
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Stage 1: Onboarding & PAR-Q+ Safety Gate Banner -->
    <NuxtLink
      v-if="!store.activeClient.value?.health_status || store.activeClient.value.health_status === 'not_submitted'"
      to="/client/onboarding"
      class="block bg-brand-earth text-white rounded-3xl p-4 shadow-md hover:bg-brand-accent transition-all"
    >
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <Icon name="ph:clipboard-text-fill" class="w-6 h-6 text-brand-sand" />
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase tracking-widest text-brand-sand/85">Step 1 · Required Before Starting</span>
            <h3 class="font-heading font-black text-base uppercase leading-tight">Complete Initial Assessment & PAR-Q+</h3>
            <p class="text-[11px] text-white/80 mt-0.5">Profile, lifestyle, nutrition & health screening (10–15m)</p>
          </div>
        </div>
        <Icon name="ph:arrow-right-bold" class="w-5 h-5 shrink-0 text-brand-sand" />
      </div>
    </NuxtLink>

    <div
      v-else
      class="bg-brand-cream border rounded-2xl px-4 py-3 flex items-center justify-between gap-3 shadow-sm"
      :class="store.activeClient.value.health_status === 'cleared'
        ? 'border-emerald-300'
        : store.activeClient.value.health_status === 'review_required'
          ? 'border-amber-300 bg-amber-50/50'
          : 'border-brand-charcoal/10'"
    >
      <div class="flex items-center gap-2.5 text-xs">
        <Icon
          :name="store.activeClient.value.health_status === 'cleared'
            ? 'ph:shield-check-fill'
            : store.activeClient.value.health_status === 'review_required'
              ? 'ph:shield-warning-fill'
              : 'ph:clock-fill'"
          class="w-5 h-5 shrink-0"
          :class="store.activeClient.value.health_status === 'cleared'
            ? 'text-emerald-600'
            : store.activeClient.value.health_status === 'review_required'
              ? 'text-amber-600'
              : 'text-brand-accent'"
        />
        <div>
          <p class="font-bold text-brand-charcoal leading-tight">
            {{ store.activeClient.value.health_status === 'cleared'
              ? 'Health Screening Cleared'
              : store.activeClient.value.health_status === 'review_required'
                ? 'Coach Health Review Required'
                : 'Assessment Submitted · Pending Coach Review' }}
          </p>
          <p class="text-[11px] text-brand-muted">
            {{ store.activeClient.value.coaching_duration || 'Online PT' }} Program
          </p>
        </div>
      </div>
      <NuxtLink to="/client/onboarding" class="text-[11px] font-bold text-brand-accent hover:underline shrink-0">
        View Form
      </NuxtLink>
    </div>

    <!-- Stage 2: Coaching Program Phase & Daily Steps Card -->
    <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-4 shadow-sm space-y-3">
      <div class="flex items-start justify-between gap-2">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">
            {{ programProgress.duration }} Coaching Program · Week {{ programProgress.currentWeek }} of {{ programProgress.totalWeeks }}
          </span>
          <h3 class="font-heading font-black text-base text-brand-charcoal uppercase leading-tight mt-0.5">
            {{ programProgress.activePhase.title }}
          </h3>
        </div>
        <button
          @click="showFullRoadmap = !showFullRoadmap"
          class="text-[11px] font-bold text-brand-accent hover:underline shrink-0"
        >
          {{ showFullRoadmap ? 'Hide Plan' : 'Full Plan' }}
        </button>
      </div>

      <div class="w-full h-2 bg-brand-charcoal/10 rounded-full overflow-hidden">
        <div
          class="h-full bg-brand-accent rounded-full transition-all duration-300"
          :style="{ width: `${programProgress.percentComplete}%` }"
        ></div>
      </div>

      <p class="text-xs text-brand-muted leading-snug">
        {{ programProgress.activePhase.goal }}
      </p>

      <div class="grid grid-cols-2 gap-2 pt-1">
        <div class="bg-brand-dark border border-brand-charcoal/10 rounded-2xl px-3 py-2">
          <span class="text-[10px] uppercase font-bold text-brand-muted block">Daily Step Target</span>
          <span class="font-mono font-bold text-sm text-brand-charcoal">
            {{ (store.activeClient.value?.target_daily_steps || 8000).toLocaleString() }} steps
          </span>
        </div>
        <div class="bg-brand-dark border border-brand-charcoal/10 rounded-2xl px-3 py-2">
          <span class="text-[10px] uppercase font-bold text-brand-muted block">Weekly Split</span>
          <span class="font-bold text-xs text-brand-charcoal truncate block mt-0.5">
            {{ store.activeClient.value?.weekly_training_schedule || '3 Days — Full Body' }}
          </span>
        </div>
      </div>

      <!-- Expandable Full Phase Roadmap -->
      <div v-if="showFullRoadmap" class="pt-3 border-t border-brand-charcoal/10 space-y-2">
        <div
          v-for="phase in programProgress.template.phases"
          :key="phase.phaseNumber"
          class="p-3 rounded-2xl border text-xs"
          :class="phase.phaseNumber === programProgress.activePhase.phaseNumber
            ? 'bg-brand-accent/10 border-brand-accent'
            : 'bg-brand-dark border-brand-charcoal/10 opacity-80'"
        >
          <div class="flex items-center justify-between">
            <span class="font-bold text-brand-charcoal">{{ phase.title }}</span>
            <span class="font-mono text-[10px] font-bold text-brand-accent">{{ phase.periodLabel }}</span>
          </div>
          <p class="text-[11px] text-brand-muted mt-0.5">{{ phase.goal }}</p>
        </div>
      </div>
    </div>

    <!-- Stage 3: Weekly Check-in Action Card -->
    <NuxtLink
      to="/client/checkin"
      class="block bg-brand-cream border border-brand-charcoal/10 hover:border-brand-accent rounded-3xl p-4 shadow-sm transition-all"
    >
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div
            class="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            :class="store.activeClient.value?.weekly_checkin_status === 'Completed'
              ? 'bg-emerald-500/15 text-emerald-700'
              : 'bg-brand-accent/15 text-brand-accent'"
          >
            <Icon
              :name="store.activeClient.value?.weekly_checkin_status === 'Completed' ? 'ph:check-circle-fill' : 'ph:calendar-check-fill'"
              class="w-6 h-6"
            />
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">
              Week {{ programProgress.currentWeek }} Check-in · Sunday Routine
            </span>
            <h4 class="font-heading font-black text-base text-brand-charcoal uppercase leading-tight">
              {{ store.activeClient.value?.weekly_checkin_status === 'Completed' ? 'Weekly Check-in Submitted' : 'Submit Weekly Check-in' }}
            </h4>
            <p class="text-[11px] text-brand-muted">
              {{ store.activeClientCheckins.value[0]?.coach_reviewed
                ? 'Coach Yondy left new feedback — tap to read'
                : 'Log weight, workouts, steps, biofeedback & wins' }}
            </p>
          </div>
        </div>
        <Icon name="ph:arrow-right-bold" class="w-4 h-4 text-brand-charcoal/60 shrink-0" />
      </div>
    </NuxtLink>

    <!-- Macro Snapshot Rings -->
    <MacroRings
      :consumedCalories="store.nutritionTotals.value.calories"
      :targetCalories="store.currentUser.value.target_calories"
      :consumedProtein="store.nutritionTotals.value.protein"
      :targetProtein="store.currentUser.value.target_protein"
      :consumedCarbs="store.nutritionTotals.value.carbs"
      :targetCarbs="store.currentUser.value.target_carbs"
      :consumedFat="store.nutritionTotals.value.fat"
      :targetFat="store.currentUser.value.target_fat"
    />

    <!-- Quick Food Scanner CTA Banner -->
    <button
      @click="showCamera = true"
      class="w-full bg-gradient-to-r from-brand-sand via-brand-gray to-brand-cream border-2 border-brand-accent rounded-3xl p-4 flex items-center justify-between shadow-md hover:scale-102 active:scale-98 transition-all group"
    >
      <div class="flex items-center gap-3 text-left">
        <div class="w-12 h-12 rounded-2xl bg-brand-accent text-white flex items-center justify-center shadow-md group-hover:rotate-12 transition-transform">
          <Icon name="ph:camera-fill" class="w-6 h-6" />
        </div>
        <div>
          <h4 class="font-heading font-black text-sm uppercase text-brand-charcoal">Scan Meal With AI</h4>
          <p class="text-xs text-brand-accent font-bold">Gemini Flash Portion & Macro Intake</p>
        </div>
      </div>
      <div class="w-8 h-8 rounded-full bg-brand-charcoal/10 flex items-center justify-center text-brand-charcoal">
        <Icon name="ph:arrow-right-bold" class="w-4 h-4" />
      </div>
    </button>

    <div v-if="scanError" class="p-3 bg-red-50 border border-red-300 text-red-800 rounded-2xl text-xs font-medium">
      {{ scanError }}
    </div>

    <!-- Upcoming Scheduled Training Session Badge with Countdown -->
    <div class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-5 relative overflow-hidden shadow-sm">
      <div class="flex items-center justify-between mb-3">
        <span class="text-[10px] font-bold text-brand-accent uppercase tracking-widest flex items-center gap-1.5">
          <Icon name="ph:calendar-check-fill" class="w-3.5 h-3.5" />
          Scheduled Session
        </span>
        <span 
          v-if="store.nextSession.value"
          class="bg-brand-accent/15 border border-brand-accent/40 text-brand-accent text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full"
        >
          ⏱ {{ countdownText }}
        </span>
      </div>

      <div v-if="store.nextSession.value" class="space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <h4 class="font-heading font-black text-base text-brand-charcoal">
              {{ store.nextSession.value.session_type }}
            </h4>
            <p class="text-xs text-brand-charcoal/70">
              With Coach Yondy • In-Home Doorstep Session
            </p>
          </div>
          <div class="text-right font-mono">
            <p class="text-xs font-bold text-brand-charcoal">
              {{ new Date(store.nextSession.value.start_time).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) }}
            </p>
            <p class="text-xs text-brand-accent font-bold">
              {{ new Date(store.nextSession.value.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }}
            </p>
          </div>
        </div>

        <!-- 12-Hour Cancellation Rule Notice -->
        <div v-if="cancelWarning" class="p-3 bg-red-500/15 border border-red-500 rounded-xl text-xs text-red-700 flex items-center gap-2 font-medium">
          <Icon name="ph:warning-bold" class="w-4 h-4 shrink-0" />
          <span>{{ cancelWarning }}</span>
        </div>

        <div class="pt-2 border-t border-brand-charcoal/10 flex items-center justify-between">
          <span class="text-[10px] text-brand-charcoal/60">12h Cancellation Policy</span>
          <button 
            @click="handleCancelSession"
            class="text-[11px] font-bold text-brand-charcoal/70 hover:text-red-600 transition-colors"
          >
            Reschedule / Cancel
          </button>
        </div>
      </div>

      <div v-else class="text-center py-4 space-y-2">
        <p class="text-xs text-brand-charcoal/70">You have no upcoming confirmed sessions.</p>
        <NuxtLink 
          to="/book" 
          class="inline-block bg-brand-dark hover:bg-brand-charcoal hover:text-white text-brand-charcoal font-bold text-xs py-2 px-4 rounded-xl border border-brand-charcoal/15 transition-all shadow-sm"
        >
          Book 1-on-1 Session
        </NuxtLink>
      </div>
    </div>

    <!-- Today's Workout Quick-Launch Card -->
    <div class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-5 space-y-3 shadow-sm">
      <div class="flex items-center justify-between">
        <span class="text-[10px] font-bold text-brand-accent uppercase tracking-widest">Assigned Split</span>
        <NuxtLink to="/client/workouts" class="text-xs font-bold text-brand-accent hover:underline flex items-center gap-1">
          <span>Start Workout</span>
          <Icon name="ph:arrow-right-bold" class="w-3.5 h-3.5" />
        </NuxtLink>
      </div>

      <div v-if="store.exercisesList.value.length > 0" class="flex items-center gap-3">
        <div class="w-12 h-12 rounded-2xl bg-brand-dark border border-brand-charcoal/10 flex items-center justify-center text-brand-accent shadow-sm">
          <Icon name="ph:barbell-fill" class="w-6 h-6" />
        </div>
        <div>
          <h4 class="font-heading font-black text-base text-brand-charcoal">Monday: Push Day A</h4>
          <p class="text-xs text-brand-charcoal/70">{{ store.exercisesList.value.length }} Exercises • Ready to Log</p>
        </div>
      </div>

      <div v-else class="flex items-center gap-3">
        <div class="w-12 h-12 rounded-2xl bg-brand-dark border border-dashed border-brand-charcoal/20 flex items-center justify-center text-brand-muted shrink-0">
          <Icon name="ph:barbell-bold" class="w-6 h-6" />
        </div>
        <div>
          <h4 class="font-heading font-black text-sm text-brand-charcoal">No Workouts Assigned Yet</h4>
          <p class="text-[11px] text-brand-muted">Coach Yondy will upload your custom split after your onboarding review.</p>
        </div>
      </div>
    </div>

    <!-- Daily Hydration Tracker -->
    <div class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-5 flex items-center justify-between gap-4 shadow-sm">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-500/30 text-sky-700 flex items-center justify-center shrink-0">
          <Icon name="ph:drop-fill" class="w-6 h-6" />
        </div>
        <div>
          <h4 class="font-heading font-black text-sm text-brand-charcoal">Hydration</h4>
          <p class="text-xs font-mono text-brand-charcoal/70">
            <span class="text-brand-charcoal font-bold">{{ store.dailyWaterMl.value }}</span> / 3,500 ml
          </p>
        </div>
      </div>

      <button
        @click="store.addWater(250)"
        class="bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-800 font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 active:scale-95 shadow-sm"
      >
        <Icon name="ph:plus-bold" class="w-3.5 h-3.5" />
        <span>+250 ml</span>
      </button>
    </div>

    <!-- Camera Capture Modal -->
    <CameraCaptureModal
      v-if="showCamera"
      @captured="handlePhotoCaptured"
      @close="showCamera = false"
    />

    <!-- Live AI Processing Loading Overlay -->
    <MealScanningOverlay
      v-if="isAnalyzing"
      :imageUrl="scannedImageUrl"
      statusText="Analyzing Your Plate..."
    />

    <!-- Review & Edit Modal -->
    <MealReviewModal
      v-if="showReview"
      :imageUrl="scannedImageUrl"
      :mealType="scannedMealType"
      :initialItems="initialParsedItems"
      :coachTip="aiCoachTip"
      :saving="isSavingMeal"
      @save="handleMealSaved"
      @cancel="showReview = false"
    />
  </div>
</template>

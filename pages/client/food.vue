<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useEndureStore, getLocalDateKey, type MealLog } from '~/composables/useEndureStore'
import { useAuth } from '~/composables/useAuth'
import { useSupabase } from '~/composables/useSupabase'
import CameraCaptureModal from '~/components/food/CameraCaptureModal.vue'
import MealReviewModal from '~/components/food/MealReviewModal.vue'
import MealScanningOverlay from '~/components/food/MealScanningOverlay.vue'

definePageMeta({
  layout: 'client',
  middleware: ['auth']
})

useHead({
  title: 'AI Food Scanner & Nutrition Diary | EndureFitness PWA',
  meta: [
    { name: 'description', content: 'Log and scan meals using Google Gemini Flash vision AI. Track daily protein, calories, calendar history, and coach feedback.' }
  ]
})

const store = useEndureStore()
const auth = useAuth()
const { supabase, isConfigured } = useSupabase()

// Daily Calendar Date State (resets daily to local today YYYY-MM-DD!)
const todayKey = getLocalDateKey(new Date())
const selectedDateKey = ref<string>(todayKey)

// Build 7-day sliding strip ending at today (or centered around selectedDateKey)
const last7Days = computed(() => {
  const days: { key: string; weekday: string; dayNum: number; isToday: boolean; hasMeals: boolean }[] = []
  const now = new Date()
  for (let offset = -6; offset <= 0; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
    const key = getLocalDateKey(d)
    days.push({
      key,
      weekday: d.toLocaleDateString([], { weekday: 'short' }),
      dayNum: d.getDate(),
      isToday: key === todayKey,
      hasMeals: store.loggedMealDateKeys.value.has(key)
    })
  }
  return days
})

const shiftSelectedDate = (deltaDays: number) => {
  const d = new Date(`${selectedDateKey.value}T12:00:00`)
  d.setDate(d.getDate() + deltaDays)
  selectedDateKey.value = getLocalDateKey(d)
}

const selectedDateLabel = computed(() => {
  if (selectedDateKey.value === todayKey) return 'Today'
  const d = new Date(`${selectedDateKey.value}T12:00:00`)
  return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
})

const selectedDayMeals = computed(() => store.getMealsForDate(selectedDateKey.value))
const selectedDayTotals = computed(() => store.getNutritionTotalsForDate(selectedDateKey.value))

// AI Scanner State
const showCamera = ref(false)
const isAnalyzing = ref(false)
const isSavingMeal = ref(false)
const showReview = ref(false)
const scannedImageUrl = ref('')
const scannedMealType = ref<'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'>('Lunch')
const initialParsedItems = ref<any[]>([])
const aiCoachTip = ref('')
const scanError = ref('')
const saveSuccessToast = ref('')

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
    console.error('Food scanning error:', err)
    scanError.value = 'Could not analyze meal photo right now. Please try again.'
  } finally {
    isAnalyzing.value = false
  }
}

const handleMealSaved = async (payload: any) => {
  isSavingMeal.value = true
  try {
    // 1. Upload compressed WebP photo to Cloudflare R2 (falls back cleanly to compressed inline WebP if R2 not set)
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
    } catch (uploadErr) {
      console.warn('Meal image upload warning, keeping compressed image:', uploadErr)
    }

    const saved = store.addMeal({
      ...payload,
      image_url: finalImageUrl
    })

    // 2. Persist to Supabase meal_logs for real users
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

    // Jump calendar view to the saved date so the client sees it immediately
    selectedDateKey.value = getLocalDateKey(saved.logged_at)
    showReview.value = false
    saveSuccessToast.value = `Saved to ${saved.meal_type} (${saved.total_calories} kcal)!`
    setTimeout(() => (saveSuccessToast.value = ''), 3500)
  } finally {
    isSavingMeal.value = false
  }
}

// Fetch live meal history from Supabase for real clients
onMounted(async () => {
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

// Group selected day's meals by category
const mealCategories = ['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const

const getMealsByCategory = (category: string) => {
  return selectedDayMeals.value.filter(m => m.meal_type === category)
}
</script>

<template>
  <div class="space-y-5 pb-6">
    <!-- Header with AI Camera Trigger -->
    <div class="flex items-center justify-between">
      <div>
        <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">Nutrition Intake</span>
        <h2 class="font-heading font-black text-2xl uppercase tracking-tight text-brand-charcoal">Daily Meal Diary</h2>
      </div>

      <button
        @click="showCamera = true"
        class="bg-brand-earth text-white font-heading font-black text-xs uppercase tracking-wider px-3.5 py-2.5 rounded-xl hover:bg-brand-accent transition-all shadow-md flex items-center gap-1.5 active:scale-95"
      >
        <Icon name="ph:camera-fill" class="w-4 h-4 text-brand-sand" />
        <span>Scan Food</span>
      </button>
    </div>

    <!-- Calendar Day Selector & 7-Day Strip (Resets Daily + Check Back Any Past Date) -->
    <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-3.5 shadow-sm space-y-3">
      <div class="flex items-center justify-between gap-2">
        <button
          @click="shiftSelectedDate(-1)"
          class="w-8 h-8 rounded-xl bg-brand-dark border border-brand-charcoal/10 flex items-center justify-center text-brand-charcoal hover:border-brand-accent active:scale-90"
          title="Previous day"
        >
          <Icon name="ph:caret-left-bold" class="w-4 h-4" />
        </button>

        <div class="flex items-center gap-2">
          <label class="relative inline-flex items-center gap-1.5 bg-brand-dark border border-brand-charcoal/15 px-3 py-1.5 rounded-xl text-xs font-bold text-brand-charcoal cursor-pointer hover:border-brand-accent">
            <Icon name="ph:calendar-blank-bold" class="w-4 h-4 text-brand-accent" />
            <span>{{ selectedDateLabel }}</span>
            <input
              v-model="selectedDateKey"
              type="date"
              :max="todayKey"
              class="absolute inset-0 opacity-0 cursor-pointer"
            />
          </label>
          <button
            v-if="selectedDateKey !== todayKey"
            @click="selectedDateKey = todayKey"
            class="text-[10px] font-bold bg-brand-accent/15 text-brand-accent px-2.5 py-1.5 rounded-lg"
          >
            Today
          </button>
        </div>

        <button
          @click="shiftSelectedDate(1)"
          :disabled="selectedDateKey >= todayKey"
          class="w-8 h-8 rounded-xl bg-brand-dark border border-brand-charcoal/10 flex items-center justify-center text-brand-charcoal hover:border-brand-accent active:scale-90 disabled:opacity-30"
          title="Next day"
        >
          <Icon name="ph:caret-right-bold" class="w-4 h-4" />
        </button>
      </div>

      <!-- 7-Day Quick Strip -->
      <div class="grid grid-cols-7 gap-1">
        <button
          v-for="d in last7Days"
          :key="d.key"
          @click="selectedDateKey = d.key"
          class="py-2 rounded-xl flex flex-col items-center justify-center transition-all relative"
          :class="selectedDateKey === d.key
            ? 'bg-brand-earth text-white shadow-sm'
            : 'bg-brand-dark text-brand-charcoal/75 hover:bg-brand-sand/60'"
        >
          <span class="text-[9px] uppercase font-bold opacity-75">{{ d.weekday }}</span>
          <span class="font-mono font-bold text-xs mt-0.5">{{ d.dayNum }}</span>
          <span
            v-if="d.hasMeals"
            class="w-1.5 h-1.5 rounded-full mt-0.5"
            :class="selectedDateKey === d.key ? 'bg-brand-sand' : 'bg-emerald-500'"
          ></span>
          <span v-else class="w-1.5 h-1.5 mt-0.5"></span>
        </button>
      </div>
    </div>

    <div v-if="saveSuccessToast" class="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl text-xs font-bold flex items-center gap-2">
      <Icon name="ph:check-circle-fill" class="w-4 h-4 text-emerald-600 shrink-0" />
      <span>{{ saveSuccessToast }}</span>
    </div>

    <div v-if="scanError" class="p-3 bg-red-50 border border-red-300 text-red-800 rounded-2xl text-xs font-medium">
      {{ scanError }}
    </div>

    <!-- Selected Day Caloric Summary Banner -->
    <div class="bg-brand-gray border border-brand-charcoal/10 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-sm">
      <div>
        <p class="text-[10px] uppercase font-bold text-brand-charcoal/60">
          {{ selectedDateKey === todayKey ? 'Consumed Today' : `Consumed · ${selectedDateLabel}` }}
        </p>
        <p class="font-heading font-black text-2xl text-brand-charcoal">
          {{ selectedDayTotals.calories }}
          <span class="text-xs font-sans text-brand-charcoal/60 font-normal">/ {{ store.currentUser.value.target_calories }} kcal</span>
        </p>
      </div>

      <div class="flex items-center gap-3 text-right font-mono text-xs">
        <div>
          <span class="text-[10px] text-brand-charcoal/60 block">Protein</span>
          <span class="font-bold text-sky-700">{{ selectedDayTotals.protein }}g</span>
        </div>
        <div>
          <span class="text-[10px] text-brand-charcoal/60 block">Carbs</span>
          <span class="font-bold text-amber-700">{{ selectedDayTotals.carbs }}g</span>
        </div>
        <div>
          <span class="text-[10px] text-brand-charcoal/60 block">Fat</span>
          <span class="font-bold text-rose-700">{{ selectedDayTotals.fat }}g</span>
        </div>
      </div>
    </div>

    <!-- Categorized Meal Groups (Breakfast, Lunch, Dinner, Snack) -->
    <div class="space-y-5">
      <div
        v-for="category in mealCategories"
        :key="category"
        class="space-y-2.5"
      >
        <div class="flex items-center justify-between px-1">
          <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-brand-accent"></span>
            {{ category }}
          </h3>
          <span class="text-[11px] font-mono text-brand-charcoal/60">
            {{ getMealsByCategory(category).reduce((sum, m) => sum + m.total_calories, 0) }} kcal
          </span>
        </div>

        <!-- Meals in this category -->
        <div v-if="getMealsByCategory(category).length > 0" class="space-y-3">
          <div
            v-for="meal in getMealsByCategory(category)"
            :key="meal.id"
            class="bg-brand-cream border border-brand-charcoal/10 rounded-2xl p-4 space-y-3 shadow-sm"
          >
            <div class="flex gap-3">
              <img
                :src="meal.image_url"
                :alt="meal.meal_type"
                class="w-16 h-16 rounded-xl object-cover border border-brand-charcoal/10 shrink-0"
              />
              <div class="flex-grow min-w-0">
                <div class="flex items-center justify-between gap-2">
                  <h4 class="font-heading font-black text-sm text-brand-charcoal truncate">
                    {{ meal.items[0]?.name || meal.meal_type }}
                  </h4>
                  <span class="font-mono font-bold text-xs text-brand-accent shrink-0">
                    {{ meal.total_calories }} kcal
                  </span>
                </div>

                <div class="flex gap-2 text-[10px] text-brand-charcoal/70 mt-1 font-mono">
                  <span class="text-sky-700 font-bold">P: {{ meal.total_protein }}g</span>
                  <span>•</span>
                  <span class="text-amber-700 font-bold">C: {{ meal.total_carbs }}g</span>
                  <span>•</span>
                  <span class="text-rose-700 font-bold">F: {{ meal.total_fat }}g</span>
                </div>
              </div>
            </div>

            <!-- Itemized Ingredients Chips -->
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="(item, i) in meal.items"
                :key="i"
                class="bg-brand-dark px-2 py-0.5 rounded-md text-[10px] text-brand-charcoal border border-brand-charcoal/10 font-medium"
              >
                {{ item.name }} ({{ item.grams }}g)
              </span>
            </div>

            <!-- Coach / AI Note -->
            <div
              v-if="meal.coach_comment || meal.is_approved"
              class="p-2.5 rounded-xl bg-brand-dark border border-brand-accent/25 text-xs space-y-1"
            >
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold text-brand-accent uppercase tracking-wider flex items-center gap-1">
                  <Icon name="ph:check-circle-fill" class="w-3.5 h-3.5 text-brand-accent" />
                  {{ meal.is_approved ? 'Coach Yondy Reviewed' : 'Logged to Diary' }}
                </span>
              </div>
              <p v-if="meal.coach_comment" class="text-[11px] text-brand-charcoal/80 italic">
                "{{ meal.coach_comment }}"
              </p>
            </div>
          </div>
        </div>

        <!-- Empty category placeholder -->
        <div
          v-else
          class="p-3.5 rounded-xl border border-dashed border-brand-charcoal/15 bg-brand-gray/40 text-xs text-brand-charcoal/60 flex items-center justify-between"
        >
          <span>No {{ category.toLowerCase() }} logged</span>
          <button
            @click="showCamera = true; scannedMealType = category"
            class="text-brand-accent hover:underline font-bold text-[11px]"
          >
            + Snap Photo
          </button>
        </div>
      </div>
    </div>

    <!-- Camera Modal -->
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

    <!-- Review & Confirm Meal Slot Modal -->
    <MealReviewModal
      v-if="showReview"
      :imageUrl="scannedImageUrl"
      :mealType="scannedMealType"
      :initialItems="initialParsedItems"
      :coachTip="aiCoachTip"
      :defaultDateKey="selectedDateKey"
      :saving="isSavingMeal"
      @save="handleMealSaved"
      @cancel="showReview = false"
    />
  </div>
</template>

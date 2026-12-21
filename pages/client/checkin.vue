<script setup lang="ts">
import { ref, computed } from 'vue'
import { useEndureStore } from '~/composables/useEndureStore'

definePageMeta({
  layout: 'client',
  middleware: ['auth']
})

useHead({
  title: 'Weekly Check-in | Endure Fitness Online PT'
})

const store = useEndureStore()
const programProgress = computed(() => store.getClientProgramProgress(store.activeClient.value))

const activeTab = ref<'form' | 'history'>('form')
const errorMsg = ref('')
const justSubmitted = ref(false)

const form = ref({
  week_number: programProgress.value.currentWeek,
  current_weight_kg: null as number | null,
  workouts_completed: '3 workouts',
  nutrition_days_followed: '5 days',
  avg_daily_steps: store.activeClient.value?.target_daily_steps || 8000,
  avg_sleep_hours: '6–7 hours',
  daily_water_intake: '2.0 – 3.0 L',
  energy_level: 7,
  hunger_level: 5,
  workout_performance: 7,
  nutrition_consistency: 7,
  experienced_pain: 'No' as 'Yes' | 'No',
  pain_details: '',
  biggest_challenge: '',
  what_went_well: '',
  improve_next_week: '',
  help_needed: '',
  progress_photo_url: '',
  meal_photo_url: '',
  workout_screenshot_url: ''
})

const weekOptions = computed(() => {
  const total = programProgress.value.totalWeeks
  return Array.from({ length: total }, (_, i) => i + 1)
})

const handleFileUpload = (
  event: Event,
  field: 'progress_photo_url' | 'meal_photo_url' | 'workout_screenshot_url'
) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      form.value[field] = reader.result
    }
  }
  reader.readAsDataURL(file)
}

const submitCheckin = () => {
  errorMsg.value = ''
  if (!form.value.current_weight_kg || form.value.current_weight_kg < 25 || form.value.current_weight_kg > 300) {
    errorMsg.value = 'Please enter a valid Current Weight (kg).'
    return
  }
  if (form.value.experienced_pain === 'Yes' && !form.value.pain_details.trim()) {
    errorMsg.value = 'Please describe where you felt pain or discomfort so Coach Yondy can adjust safely.'
    return
  }

  store.submitWeeklyCheckin({
    week_number: form.value.week_number,
    current_weight_kg: form.value.current_weight_kg,
    workouts_completed: form.value.workouts_completed,
    nutrition_days_followed: form.value.nutrition_days_followed,
    avg_daily_steps: Number(form.value.avg_daily_steps) || 0,
    avg_sleep_hours: form.value.avg_sleep_hours,
    daily_water_intake: form.value.daily_water_intake,
    energy_level: form.value.energy_level,
    hunger_level: form.value.hunger_level,
    workout_performance: form.value.workout_performance,
    nutrition_consistency: form.value.nutrition_consistency,
    experienced_pain: form.value.experienced_pain,
    pain_details: form.value.pain_details,
    biggest_challenge: form.value.biggest_challenge,
    what_went_well: form.value.what_went_well,
    improve_next_week: form.value.improve_next_week,
    help_needed: form.value.help_needed,
    progress_photo_url: form.value.progress_photo_url || undefined,
    meal_photo_url: form.value.meal_photo_url || undefined,
    workout_screenshot_url: form.value.workout_screenshot_url || undefined
  })

  justSubmitted.value = true
  activeTab.value = 'history'
  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="space-y-5 pb-6">
    <!-- Top Bar -->
    <div class="flex items-center justify-between">
      <NuxtLink to="/client" class="inline-flex items-center gap-1.5 text-xs font-bold text-brand-muted hover:text-brand-charcoal">
        <Icon name="ph:arrow-left-bold" class="w-4 h-4" />
        Back to Dashboard
      </NuxtLink>
      <span class="text-[10px] font-bold uppercase tracking-widest bg-brand-accent/15 text-brand-accent px-2.5 py-1 rounded-full">
        Form 03 · Weekly
      </span>
    </div>

    <!-- Header -->
    <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-4 shadow-sm space-y-3">
      <div>
        <h1 class="font-heading font-black text-2xl text-brand-charcoal uppercase leading-tight">
          Weekly Check-in
        </h1>
        <p class="text-xs text-brand-muted mt-0.5">
          Submit every Sunday evening so Coach Yondy can review your progress & tune next week.
        </p>
      </div>

      <div class="grid grid-cols-2 gap-2 bg-brand-dark p-1 rounded-2xl border border-brand-charcoal/10">
        <button
          @click="activeTab = 'form'"
          class="py-2 rounded-xl text-xs font-bold transition-all"
          :class="activeTab === 'form' ? 'bg-brand-earth text-white shadow-sm' : 'text-brand-charcoal/70'"
        >
          Submit Check-in
        </button>
        <button
          @click="activeTab = 'history'"
          class="py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
          :class="activeTab === 'history' ? 'bg-brand-earth text-white shadow-sm' : 'text-brand-charcoal/70'"
        >
          <span>History & Feedback</span>
          <span class="px-1.5 py-0.5 rounded-full text-[10px] bg-brand-accent/20 text-brand-accent" :class="activeTab === 'history' && '!bg-white/20 !text-white'">
            {{ store.activeClientCheckins.value.length }}
          </span>
        </button>
      </div>
    </div>

    <!-- Success Banner -->
    <div
      v-if="justSubmitted"
      class="p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl text-xs space-y-1"
    >
      <p class="font-bold flex items-center gap-1.5">
        <Icon name="ph:check-circle-fill" class="w-4 h-4 text-emerald-600" />
        Week {{ form.week_number }} Check-in Submitted!
      </p>
      <p class="text-[11px]">
        Your Master Dashboard status is now marked Completed and your weight has been logged. Coach Yondy's feedback will appear below once reviewed.
      </p>
    </div>

    <!-- TAB 1: FORM 03 -->
    <div v-if="activeTab === 'form'" class="space-y-4">
      <div v-if="errorMsg" class="p-3 bg-red-50 border border-red-300 text-red-800 rounded-2xl text-xs font-medium flex items-center gap-2">
        <Icon name="ph:warning-circle-fill" class="w-4 h-4 shrink-0" />
        <span>{{ errorMsg }}</span>
      </div>

      <!-- Core Numbers -->
      <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-3.5 shadow-sm">
        <h2 class="font-heading font-bold text-sm uppercase text-brand-charcoal">1. Weekly Numbers</h2>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Week Number *</label>
            <select v-model.number="form.week_number" class="field-input">
              <option v-for="w in weekOptions" :key="w" :value="w">Week {{ w }}</option>
            </select>
          </div>
          <div>
            <label class="field-label">Current Weight (kg) *</label>
            <input v-model.number="form.current_weight_kg" type="number" step="0.1" placeholder="e.g. 78.2" class="field-input font-mono" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Workouts Completed</label>
            <select v-model="form.workouts_completed" class="field-input">
              <option>0 workouts</option>
              <option>1 workout</option>
              <option>2 workouts</option>
              <option>3 workouts</option>
              <option>4 workouts</option>
              <option>5 workouts</option>
              <option>6+ workouts</option>
            </select>
          </div>
          <div>
            <label class="field-label">Days Followed Nutrition</label>
            <select v-model="form.nutrition_days_followed" class="field-input">
              <option>0–1 days</option>
              <option>2–3 days</option>
              <option>4 days</option>
              <option>5 days</option>
              <option>6 days</option>
              <option>7 days (100%)</option>
            </select>
          </div>
        </div>

        <div>
          <label class="field-label">Average Daily Steps</label>
          <input v-model.number="form.avg_daily_steps" type="number" step="100" placeholder="e.g. 8500" class="field-input font-mono" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Average Sleep</label>
            <select v-model="form.avg_sleep_hours" class="field-input">
              <option>Under 5 hours</option>
              <option>5–6 hours</option>
              <option>6–7 hours</option>
              <option>7–8 hours</option>
              <option>8+ hours</option>
            </select>
          </div>
          <div>
            <label class="field-label">Daily Water Intake</label>
            <select v-model="form.daily_water_intake" class="field-input">
              <option>Under 1.0 L</option>
              <option>1.0 – 1.5 L</option>
              <option>1.5 – 2.0 L</option>
              <option>2.0 – 3.0 L</option>
              <option>3.0 L+</option>
            </select>
          </div>
        </div>
      </div>

      <!-- 1-10 Biofeedback Ratings -->
      <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-4 shadow-sm">
        <h2 class="font-heading font-bold text-sm uppercase text-brand-charcoal">2. Weekly Biofeedback (1–10)</h2>

        <div>
          <div class="flex justify-between text-xs mb-1">
            <label class="font-bold text-brand-charcoal/80">Energy Level</label>
            <span class="font-mono font-bold text-brand-accent">{{ form.energy_level }} / 10</span>
          </div>
          <input v-model.number="form.energy_level" type="range" min="1" max="10" class="w-full accent-brand-accent" />
        </div>

        <div>
          <div class="flex justify-between text-xs mb-1">
            <label class="font-bold text-brand-charcoal/80">Hunger Level</label>
            <span class="font-mono font-bold text-brand-accent">{{ form.hunger_level }} / 10</span>
          </div>
          <input v-model.number="form.hunger_level" type="range" min="1" max="10" class="w-full accent-brand-accent" />
        </div>

        <div>
          <div class="flex justify-between text-xs mb-1">
            <label class="font-bold text-brand-charcoal/80">Workout Performance</label>
            <span class="font-mono font-bold text-brand-accent">{{ form.workout_performance }} / 10</span>
          </div>
          <input v-model.number="form.workout_performance" type="range" min="1" max="10" class="w-full accent-brand-accent" />
        </div>

        <div>
          <div class="flex justify-between text-xs mb-1">
            <label class="font-bold text-brand-charcoal/80">Nutrition Consistency</label>
            <span class="font-mono font-bold text-brand-accent">{{ form.nutrition_consistency }} / 10</span>
          </div>
          <input v-model.number="form.nutrition_consistency" type="range" min="1" max="10" class="w-full accent-brand-accent" />
        </div>
      </div>

      <!-- Pain & Reflections -->
      <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-3.5 shadow-sm">
        <h2 class="font-heading font-bold text-sm uppercase text-brand-charcoal">3. Pain Check & Reflections</h2>

        <div>
          <label class="field-label">Did you experience any pain or discomfort?</label>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="opt in (['No', 'Yes'] as const)"
              :key="opt"
              type="button"
              @click="form.experienced_pain = opt"
              class="py-2 rounded-xl text-xs font-bold border transition-all"
              :class="form.experienced_pain === opt
                ? (opt === 'Yes' ? 'bg-amber-600 text-white border-amber-600' : 'bg-brand-earth text-white border-brand-earth')
                : 'bg-brand-dark text-brand-charcoal/75 border-brand-charcoal/15'"
            >
              {{ opt }}
            </button>
          </div>
        </div>

        <div v-if="form.experienced_pain === 'Yes'">
          <label class="field-label text-amber-800">Describe the pain or discomfort *</label>
          <textarea v-model="form.pain_details" rows="2" placeholder="Where, during which exercise, and severity..." class="field-input border-amber-400 bg-amber-50/40"></textarea>
        </div>

        <div>
          <label class="field-label">What was your biggest challenge this week?</label>
          <textarea v-model="form.biggest_challenge" rows="2" placeholder="e.g. Late work dinners, low sleep mid-week..." class="field-input"></textarea>
        </div>

        <div>
          <label class="field-label">What went well this week?</label>
          <textarea v-model="form.what_went_well" rows="2" placeholder="e.g. Completed all workouts, hit protein target..." class="field-input"></textarea>
        </div>

        <div>
          <label class="field-label">What would you like to improve next week?</label>
          <textarea v-model="form.improve_next_week" rows="2" placeholder="e.g. Earlier bedtime, more steps on weekdays..." class="field-input"></textarea>
        </div>

        <div>
          <label class="field-label">Do you need any help from Coach Yondy?</label>
          <textarea v-model="form.help_needed" rows="2" placeholder="Questions on meals, exercise form, travel swaps..." class="field-input"></textarea>
        </div>
      </div>

      <!-- Optional Photo Uploads -->
      <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-3 shadow-sm">
        <div>
          <h2 class="font-heading font-bold text-sm uppercase text-brand-charcoal">4. Optional Uploads</h2>
          <p class="text-[11px] text-brand-muted">Private to Coach Yondy only.</p>
        </div>

        <div class="grid grid-cols-1 gap-2.5 text-xs">
          <label class="upload-box">
            <span>Weekly Progress Photo (Optional)</span>
            <input type="file" accept="image/*" class="hidden" @change="handleFileUpload($event, 'progress_photo_url')" />
            <span class="text-brand-accent font-bold">{{ form.progress_photo_url ? 'Attached ✓' : 'Choose' }}</span>
          </label>
          <label class="upload-box">
            <span>Meal Photo (Optional)</span>
            <input type="file" accept="image/*" class="hidden" @change="handleFileUpload($event, 'meal_photo_url')" />
            <span class="text-brand-accent font-bold">{{ form.meal_photo_url ? 'Attached ✓' : 'Choose' }}</span>
          </label>
          <label class="upload-box">
            <span>Workout / Steps Screenshot (Optional)</span>
            <input type="file" accept="image/*" class="hidden" @change="handleFileUpload($event, 'workout_screenshot_url')" />
            <span class="text-brand-accent font-bold">{{ form.workout_screenshot_url ? 'Attached ✓' : 'Choose' }}</span>
          </label>
        </div>
      </div>

      <button
        type="button"
        @click="submitCheckin"
        class="w-full bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-sm uppercase tracking-wider py-4 rounded-2xl shadow-md transition-all active:scale-98 flex items-center justify-center gap-2"
      >
        <Icon name="ph:paper-plane-right-fill" class="w-4 h-4" />
        <span>Submit Week {{ form.week_number }} Check-in</span>
      </button>
    </div>

    <!-- TAB 2: CHECK-IN HISTORY & COACH FEEDBACK -->
    <div v-else class="space-y-4">
      <div v-if="store.activeClientCheckins.value.length === 0" class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-6 text-center space-y-2">
        <p class="text-xs text-brand-muted">No weekly check-ins submitted yet.</p>
        <button @click="activeTab = 'form'" class="text-xs font-bold text-brand-accent hover:underline">
          Submit your first Weekly Check-in →
        </button>
      </div>

      <div
        v-for="item in store.activeClientCheckins.value"
        :key="item.id"
        class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-4 space-y-3 shadow-sm"
      >
        <div class="flex items-center justify-between">
          <div>
            <span class="font-heading font-black text-base text-brand-charcoal">Week {{ item.week_number }} Check-in</span>
            <p class="text-[10px] text-brand-muted font-mono">
              {{ new Date(item.submitted_at).toLocaleDateString() }}
            </p>
          </div>
          <span
            class="text-[10px] font-bold px-2.5 py-1 rounded-full border"
            :class="item.coach_reviewed ? 'bg-emerald-500/15 text-emerald-800 border-emerald-400' : 'bg-amber-500/15 text-amber-800 border-amber-400'"
          >
            {{ item.coach_reviewed ? 'Reviewed by Coach' : 'Awaiting Review' }}
          </span>
        </div>

        <div class="grid grid-cols-3 gap-2 text-center bg-brand-dark p-2.5 rounded-2xl text-xs">
          <div>
            <span class="text-[10px] text-brand-muted block">Weight</span>
            <span class="font-mono font-bold text-brand-charcoal">{{ item.current_weight_kg }} kg</span>
          </div>
          <div>
            <span class="text-[10px] text-brand-muted block">Workouts</span>
            <span class="font-bold text-brand-charcoal">{{ item.workouts_completed }}</span>
          </div>
          <div>
            <span class="text-[10px] text-brand-muted block">Avg Steps</span>
            <span class="font-mono font-bold text-brand-charcoal">{{ item.avg_daily_steps.toLocaleString() }}</span>
          </div>
        </div>

        <!-- Coach Feedback Box -->
        <div v-if="item.coach_reviewed" class="p-3.5 bg-brand-sand/60 border border-brand-accent/30 rounded-2xl space-y-1.5 text-xs">
          <div class="flex items-center justify-between">
            <span class="font-bold text-brand-accent flex items-center gap-1">
              <Icon name="ph:chat-circle-text-fill" class="w-4 h-4" />
              Coach Yondy's Feedback
            </span>
            <span class="text-[10px] font-bold bg-brand-earth text-white px-2 py-0.5 rounded-md">
              {{ item.coach_adjustment_decision }}
            </span>
          </div>
          <p class="text-brand-charcoal leading-relaxed">{{ item.coach_feedback }}</p>
          <p v-if="item.coach_adjustment_notes" class="text-[11px] text-brand-muted pt-1 border-t border-brand-charcoal/10">
            <strong>Next Week Note:</strong> {{ item.coach_adjustment_notes }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.field-label {
  @apply block text-[11px] font-bold text-brand-charcoal/80 mb-1;
}
.field-input {
  @apply w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2.5 text-xs text-brand-charcoal placeholder-brand-charcoal/40 focus:outline-none focus:border-brand-accent;
}
.upload-box {
  @apply flex items-center justify-between p-3 bg-brand-dark border border-dashed border-brand-charcoal/25 rounded-xl cursor-pointer hover:border-brand-accent transition-colors;
}
</style>

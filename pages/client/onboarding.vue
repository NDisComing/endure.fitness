<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useEndureStore, type ClientAssessment, type HealthScreening } from '~/composables/useEndureStore'

definePageMeta({
  layout: 'client',
  middleware: ['auth']
})

useHead({
  title: 'Client Onboarding & PAR-Q+ | Endure Fitness Online PT'
})

const store = useEndureStore()
const router = useRouter()

const DRAFT_KEY = 'endure_stage1_onboarding_draft_v1'
const totalSteps = 7
const currentStep = ref(1)
const validationError = ref('')
const submittedResult = ref<{ status: string } | null>(null)

const stepMeta = [
  { num: 1, title: 'Personal & Body', subtitle: 'Form 01 · Section 1 of 6' },
  { num: 2, title: 'Daily Lifestyle', subtitle: 'Form 01 · Section 2 of 6' },
  { num: 3, title: 'Nutrition & Food', subtitle: 'Form 01 · Section 3 of 6' },
  { num: 4, title: 'Exercise & Fitness', subtitle: 'Form 01 · Section 4 of 6' },
  { num: 5, title: 'Sleep & Recovery', subtitle: 'Form 01 · Section 5 of 6' },
  { num: 6, title: 'Health & Goals', subtitle: 'Form 01 · Section 6 of 6' },
  { num: 7, title: 'PAR-Q+ & Consent', subtitle: 'Form 02 · Health Screening' }
]

const createDefaultAssessment = (): Omit<ClientAssessment, 'client_id' | 'submitted_at' | 'has_health_flags'> => ({
  personal: {
    full_name: store.activeClient.value?.full_name || '',
    gender: '',
    dob: '',
    age: null,
    height_cm: null,
    weight_kg: null,
    email: '',
    phone: store.activeClient.value?.phone_number || '',
    occupation: '',
    working_schedule: '',
    nationality: 'Malaysia',
    preferred_language: 'English',
    referral_source: '',
    waist_cm: null,
    hip_cm: null,
    body_fat_pct: null,
    skeletal_muscle_kg: null,
    visceral_fat_level: null,
    has_inbody: 'No'
  },
  lifestyle: {
    wake_time: '07:00',
    bed_time: '23:00',
    sleep_hours: '6–7 hours',
    activity_level: '',
    sitting_hours: '6–8 hours',
    walks_regularly: 'No',
    daily_steps: '3,000 – 5,000 steps',
    uses_tracker: 'No',
    stress_level: 5,
    energy_level: 5,
    travel_frequency: 'Rarely',
    challenges: []
  },
  nutrition: {
    meals_per_day: '3 meals',
    eats_breakfast: 'Sometimes',
    first_meal_time: '08:30',
    eat_out_frequency: '3–5 times / week',
    fast_food_frequency: '1–2 times / week',
    sugary_drinks_frequency: '1–2 times / week',
    water_intake: '1.5 – 2.0 L',
    tracks_calories: 'No',
    tracks_protein: 'No',
    food_allergies: '',
    food_intolerances: '',
    dietary_patterns: ['No specific diet'],
    supplements: '',
    challenges: [],
    food_record_breakfast: '',
    food_record_lunch: '',
    food_record_dinner: '',
    food_record_snacks: '',
    food_record_drinks: ''
  },
  fitness: {
    exercised_before: 'Yes',
    exercise_duration_history: 'Less than 6 months',
    current_exercise_types: [],
    current_days_per_week: '1–2 days',
    current_session_length: '30–45 mins',
    does_strength: 'No',
    does_cardio: 'No',
    has_gym_access: 'Yes',
    available_equipment: [],
    realistic_days_per_week: '3 Days',
    realistic_time_per_workout: '45–60 mins',
    enjoyed_exercises: [],
    disliked_exercises: '',
    consistency_barriers: []
  },
  sleep_recovery: {
    sleep_hours: '6–7 hours',
    sleep_quality: 6,
    wakes_at_night: 'No',
    feels_refreshed: 'Sometimes',
    tired_frequency: 'Sometimes',
    stress_frequency: 5,
    has_rest_days: 'Yes',
    rest_days_per_week: '2 days',
    recovery_time: '1–2 days',
    frequent_soreness: 'No',
    recovery_challenges: []
  },
  health_and_goals: {
    medical_conditions: 'No',
    heart_history: 'No',
    blood_pressure: 'No',
    diabetes: 'No',
    asthma: 'No',
    chest_pain_dizziness: 'No',
    injuries_chronic_pain: 'No',
    recent_surgery_12m: 'No',
    prescribed_medication: 'No',
    doctor_limit_exercise: 'No',
    pregnant_postpartum: 'Not applicable',
    health_notes: '',
    primary_goal: 'Fat Loss',
    target_weight_kg: null,
    desired_body_fat_pct: null,
    goal_why: '',
    tried_losing_weight_before: 'Yes',
    previous_methods: '',
    previous_challenges: '',
    preferred_duration: '3 Months',
    commitment_level: 8,
    realistic_dedication: '3–4 hours / week',
    expected_support: ['Personalised Workout Plan', 'Personalised Nutrition Guidance', 'Weekly Accountability'],
    additional_notes: ''
  }
})

const createDefaultScreening = (): Omit<HealthScreening, 'client_id' | 'submitted_at' | 'clearance_status' | 'parq_flagged'> => ({
  parq_answers: {
    q1_heart_or_bp: 'No',
    q2_chest_pain: 'No',
    q3_dizziness_balance: 'No',
    q4_other_chronic_condition: 'No',
    q5_prescribed_meds: 'No',
    q6_bone_joint_problem: 'No',
    q7_doctor_supervised_only: 'No'
  },
  health_details: '',
  acknowledgements: {
    info_accurate: false,
    notify_changes: false,
    not_medical_treatment: false,
    stop_if_symptoms: false,
    remote_coaching_limits: false,
    accurate_progress_reporting: false
  },
  consents: {
    coaching_data: false,
    health_records: false,
    private_progress_photos: false,
    marketing_photos_optional: false
  }
})

const form = ref(createDefaultAssessment())
const screening = ref(createDefaultScreening())

// Restore draft or previously submitted assessment
onMounted(() => {
  const existingAssessment = store.activeClientAssessment.value
  const existingScreening = store.activeClientScreening.value
  if (existingAssessment && existingScreening) {
    const { client_id: _c, submitted_at: _s, has_health_flags: _h, ...restAssessment } = existingAssessment
    const { client_id: _sc, submitted_at: _ss, clearance_status: _cs, parq_flagged: _pf, coach_review_notes: _crn, reviewed_at: _ra, ...restScreening } = existingScreening
    form.value = JSON.parse(JSON.stringify(restAssessment))
    screening.value = JSON.parse(JSON.stringify(restScreening))
    return
  }

  try {
    const saved = localStorage.getItem(DRAFT_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (parsed.form) form.value = { ...form.value, ...parsed.form }
      if (parsed.screening) screening.value = { ...screening.value, ...parsed.screening }
      if (parsed.step && parsed.step >= 1 && parsed.step <= totalSteps) currentStep.value = parsed.step
    }
  } catch {
    // ignore corrupt draft
  }
})

watch([form, screening, currentStep], () => {
  if (typeof window !== 'undefined' && !submittedResult.value) {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({
      form: form.value,
      screening: screening.value,
      step: currentStep.value
    }))
  }
}, { deep: true })

// Option Lists from Brother's Master System
const workingSchedules = ['Regular office hours (9am–6pm)', 'Shift work', 'Work from home', 'Freelance / Self-employed', 'Student', 'Others']
const activityLevels = [
  { label: 'Sedentary', desc: 'Mostly sitting, little movement' },
  { label: 'Lightly Active', desc: 'Some walking and daily movement' },
  { label: 'Moderately Active', desc: 'Regular walking and movement' },
  { label: 'Very Active', desc: 'Physically demanding job or active lifestyle' }
]
const lifestyleChallenges = [
  'Busy work schedule', 'Long working hours', 'Irregular meal times', 'Lack of sleep',
  'Stress', 'Frequent eating out', 'Frequent travelling', 'Lack of motivation',
  'Difficulty maintaining consistency', 'Others'
]
const dietaryPatterns = ['No specific diet', 'Halal', 'Vegetarian', 'Vegan', 'Low Carb', 'Intermittent Fasting', 'Other']
const nutritionChallenges = [
  'Overeating', 'Late-night eating', 'Emotional eating', 'Frequent snacking',
  'Lack of protein', 'Eating out too often', 'Sweet cravings', 'Portion control',
  'Inconsistent meal timing', 'Lack of nutrition knowledge'
]
const exerciseTypes = ['Weight Training', 'Running', 'Cycling', 'Swimming', 'Walking', 'HIIT', 'Yoga', 'Pilates', 'Sports', 'Other']
const equipmentOptions = ['Full Gym', 'Dumbbells', 'Resistance Bands', 'Barbell', 'Treadmill', 'Exercise Bike', 'Bodyweight Only', 'No Equipment']
const consistencyBarriers = ['Lack of time', 'Low energy / fatigue', 'No clear plan', 'Gym intimidation', 'Frequent travel', 'Joint discomfort / pain', 'Lack of accountability']
const recoveryChallenges = ['Poor sleep', 'Work stress', 'Insufficient rest', 'Muscle soreness', 'Lack of nutrition', 'Not drinking enough water', 'Excessive training', 'Irregular lifestyle', 'Others']
const primaryGoals = ['Weight Loss', 'Fat Loss', 'Muscle Building', 'Body Recomposition', 'Improve Fitness & Stamina', 'Improve Strength', 'Improve Overall Health']
const supportOptions = ['Personalised Workout Plan', 'Personalised Nutrition Guidance', 'Weekly Progress Tracking', 'Weekly Accountability', 'Exercise Demonstration Videos', 'Regular Coach Feedback', 'Lifestyle & Habit Guidance']

const splitRecommendation = computed(() => {
  const map: Record<string, string> = {
    '2 Days': 'Full Body A / B',
    '3 Days': 'Full Body (3 Sessions)',
    '4 Days': 'Upper / Lower Split',
    '5 Days': 'Individualised Split',
    '6 Days': 'Individualised Split'
  }
  return map[form.value.fitness.realistic_days_per_week] || 'Tailored by Coach'
})

const healthQuestions: { key: keyof typeof form.value.health_and_goals; label: string; allowNA?: boolean }[] = [
  { key: 'medical_conditions', label: 'Do you have any known medical conditions?' },
  { key: 'heart_history', label: 'Any history of heart disease or cardiovascular conditions?' },
  { key: 'blood_pressure', label: 'Do you have high or low blood pressure?' },
  { key: 'diabetes', label: 'Do you have diabetes or blood sugar-related conditions?' },
  { key: 'asthma', label: 'Do you have asthma or breathing-related conditions?' },
  { key: 'chest_pain_dizziness', label: 'Chest pain, dizziness, or fainting during physical activity?' },
  { key: 'injuries_chronic_pain', label: 'Any current injuries or chronic pain?' },
  { key: 'recent_surgery_12m', label: 'Undergone surgery in the past 12 months?' },
  { key: 'prescribed_medication', label: 'Currently taking any prescribed medication?' },
  { key: 'doctor_limit_exercise', label: 'Advised by a healthcare professional to limit exercise?' },
  { key: 'pregnant_postpartum', label: 'Are you pregnant or recently postpartum?', allowNA: true }
]

const parqQuestions: { key: keyof typeof screening.value.parq_answers; label: string }[] = [
  { key: 'q1_heart_or_bp', label: '1. Has your doctor ever said that you have a heart condition OR high blood pressure?' },
  { key: 'q2_chest_pain', label: '2. Do you feel pain in your chest at rest, during daily activities, OR when doing physical activity?' },
  { key: 'q3_dizziness_balance', label: '3. Do you lose balance because of dizziness OR have you lost consciousness in the last 12 months?' },
  { key: 'q4_other_chronic_condition', label: '4. Have you ever been diagnosed with another chronic medical condition (other than heart disease or high blood pressure)?' },
  { key: 'q5_prescribed_meds', label: '5. Are you currently taking prescribed medications for a chronic medical condition?' },
  { key: 'q6_bone_joint_problem', label: '6. Do you currently have (or had within the past 12 months) a bone, joint, or soft tissue problem that could be made worse by becoming more physically active?' },
  { key: 'q7_doctor_supervised_only', label: '7. Has your doctor ever said that you should only do medically supervised physical activity?' }
]

const hasHealthFlags = computed(() => {
  return healthQuestions.some(q => form.value.health_and_goals[q.key] === 'Yes')
})

const parqFlagged = computed(() => {
  return Object.values(screening.value.parq_answers).some(v => v === 'Yes')
})

const toggleArrayItem = (arr: string[], item: string) => {
  const idx = arr.indexOf(item)
  if (idx > -1) arr.splice(idx, 1)
  else arr.push(item)
}

const validateCurrentStep = (): boolean => {
  validationError.value = ''
  if (currentStep.value === 1) {
    const p = form.value.personal
    if (!p.full_name.trim() || !p.gender || !p.email.trim() || !p.phone.trim()) {
      validationError.value = 'Please fill in Full Name, Gender, Email, and Contact Number.'
      return false
    }
    if (!p.height_cm || p.height_cm < 100 || p.height_cm > 250 || !p.weight_kg || p.weight_kg < 25 || p.weight_kg > 300) {
      validationError.value = 'Please enter a valid Height (cm) and Current Weight (kg).'
      return false
    }
  }
  if (currentStep.value === 2) {
    if (!form.value.lifestyle.activity_level) {
      validationError.value = 'Please select your Daily Activity Level.'
      return false
    }
  }
  if (currentStep.value === 6) {
    if (!form.value.health_and_goals.primary_goal || !form.value.health_and_goals.preferred_duration) {
      validationError.value = 'Please select your Primary Fitness Goal and Preferred Coaching Duration.'
      return false
    }
  }
  if (currentStep.value === 7) {
    if ((hasHealthFlags.value || parqFlagged.value) && !screening.value.health_details.trim()) {
      validationError.value = 'Because you answered "Yes" to a health or PAR-Q+ question, please provide brief details for Coach Yondy to review.'
      return false
    }
    const allAck = Object.values(screening.value.acknowledgements).every(Boolean)
    if (!allAck) {
      validationError.value = 'Please review and confirm all 6 safety & coaching acknowledgements.'
      return false
    }
    const c = screening.value.consents
    if (!c.coaching_data || !c.health_records || !c.private_progress_photos) {
      validationError.value = 'Please confirm the 3 required PDPA coaching consents (marketing photo consent is optional).'
      return false
    }
  }
  return true
}

const scrollToTop = () => {
  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
}

const nextStep = () => {
  if (!validateCurrentStep()) return
  if (currentStep.value < totalSteps) {
    currentStep.value++
    scrollToTop()
  }
}

const prevStep = () => {
  validationError.value = ''
  if (currentStep.value > 1) {
    currentStep.value--
    scrollToTop()
  }
}

const submitAll = () => {
  if (!validateCurrentStep()) return

  const res = store.submitStage1Onboarding(
    {
      ...form.value,
      has_health_flags: hasHealthFlags.value
    },
    {
      ...screening.value,
      parq_flagged: parqFlagged.value
    }
  )

  if (typeof window !== 'undefined') {
    localStorage.removeItem(DRAFT_KEY)
  }

  submittedResult.value = { status: res.status }
  scrollToTop()
}
</script>

<template>
  <div class="space-y-5 pb-6">
    <!-- Top Header & Back Link -->
    <div class="flex items-center justify-between">
      <NuxtLink to="/client" class="inline-flex items-center gap-1.5 text-xs font-bold text-brand-muted hover:text-brand-charcoal">
        <Icon name="ph:arrow-left-bold" class="w-4 h-4" />
        Back to Dashboard
      </NuxtLink>
      <span class="text-[10px] font-bold uppercase tracking-widest bg-brand-accent/15 text-brand-accent px-2.5 py-1 rounded-full">
        Stage 1 Onboarding
      </span>
    </div>

    <!-- Submission Confirmation Screen -->
    <div v-if="submittedResult" class="bg-brand-cream border border-brand-charcoal/15 rounded-3xl p-6 text-center space-y-4 shadow-md">
      <div
        class="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center"
        :class="submittedResult.status === 'review_required' ? 'bg-amber-500/15 text-amber-700' : 'bg-emerald-500/15 text-emerald-700'"
      >
        <Icon
          :name="submittedResult.status === 'review_required' ? 'ph:shield-warning-fill' : 'ph:check-circle-fill'"
          class="w-9 h-9"
        />
      </div>

      <div class="space-y-1">
        <h1 class="font-heading font-black text-2xl text-brand-charcoal uppercase">Assessment Received!</h1>
        <p class="text-xs text-brand-muted leading-relaxed">
          Thank you, <span class="font-bold text-brand-charcoal">{{ form.personal.full_name }}</span>. Your Initial Assessment (Form 01) and PAR-Q+ Health Screening (Form 02) have been saved securely.
        </p>
      </div>

      <div
        class="p-4 rounded-2xl text-left text-xs space-y-1.5 border"
        :class="submittedResult.status === 'review_required'
          ? 'bg-amber-50 border-amber-300 text-amber-900'
          : 'bg-brand-dark border-brand-charcoal/10 text-brand-charcoal'"
      >
        <p class="font-bold flex items-center gap-1.5">
          <Icon :name="submittedResult.status === 'review_required' ? 'ph:warning-bold' : 'ph:clock-bold'" class="w-4 h-4 shrink-0" />
          {{ submittedResult.status === 'review_required' ? 'Coach Health Review Required' : 'Pending Coach Clearance' }}
        </p>
        <p class="text-[11px] opacity-85 leading-relaxed">
          {{ submittedResult.status === 'review_required'
            ? 'You answered "Yes" to one or more health screening items. Coach Yondy will personally review your details and discuss any needed medical clearance during your 30–45 min consultation before assigning your program.'
            : 'Coach Yondy will review your profile, schedule your 30–45 min onboarding consultation, and unlock your personalised Calories, Macros & Workout Split.' }}
        </p>
      </div>

      <div class="grid grid-cols-2 gap-2.5 pt-2">
        <NuxtLink
          to="/client"
          class="bg-brand-earth text-white font-heading font-black text-xs uppercase tracking-wider py-3 rounded-xl hover:bg-brand-accent transition-colors"
        >
          Go to Dashboard
        </NuxtLink>
        <NuxtLink
          to="/book"
          class="bg-brand-dark border border-brand-charcoal/15 text-brand-charcoal font-bold text-xs py-3 rounded-xl hover:bg-brand-charcoal/5 transition-colors"
        >
          Book Consultation
        </NuxtLink>
      </div>
    </div>

    <!-- Multi-Step Wizard -->
    <template v-else>
      <!-- Progress Card -->
      <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-4 shadow-sm space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">
              {{ stepMeta[currentStep - 1].subtitle }}
            </p>
            <h1 class="font-heading font-black text-xl text-brand-charcoal uppercase leading-tight">
              {{ stepMeta[currentStep - 1].title }}
            </h1>
          </div>
          <span class="font-mono font-bold text-xs bg-brand-dark px-2.5 py-1 rounded-lg border border-brand-charcoal/10 text-brand-charcoal">
            {{ currentStep }} / {{ totalSteps }}
          </span>
        </div>

        <!-- Step Bar -->
        <div class="w-full h-2 bg-brand-charcoal/10 rounded-full overflow-hidden">
          <div
            class="h-full bg-brand-accent rounded-full transition-all duration-300"
            :style="{ width: `${(currentStep / totalSteps) * 100}%` }"
          ></div>
        </div>

        <p class="text-[10px] text-brand-muted flex items-center gap-1">
          <Icon name="ph:floppy-disk-bold" class="w-3.5 h-3.5 text-brand-accent" />
          Progress auto-saves on this device. Est. 10–15 mins.
        </p>
      </div>

      <!-- Validation Alert -->
      <div
        v-if="validationError"
        class="p-3.5 bg-red-50 border border-red-300 text-red-800 rounded-2xl text-xs font-medium flex items-start gap-2"
      >
        <Icon name="ph:warning-circle-fill" class="w-4 h-4 shrink-0 mt-0.5" />
        <span>{{ validationError }}</span>
      </div>

      <!-- STEP 1: PERSONAL & BODY DATA -->
      <div v-if="currentStep === 1" class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-4 shadow-sm">
        <div class="space-y-3">
          <div>
            <label class="field-label">Full Name *</label>
            <input v-model="form.personal.full_name" type="text" placeholder="e.g. Alex Tan" class="field-input" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="field-label">Gender *</label>
              <select v-model="form.personal.gender" class="field-input">
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
                <option>Prefer not to say</option>
              </select>
            </div>
            <div>
              <label class="field-label">Age</label>
              <input v-model.number="form.personal.age" type="number" min="15" max="90" placeholder="e.g. 30" class="field-input" />
            </div>
          </div>

          <div>
            <label class="field-label">Date of Birth</label>
            <input v-model="form.personal.dob" type="date" class="field-input" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="field-label">Height (cm) *</label>
              <input v-model.number="form.personal.height_cm" type="number" step="0.1" placeholder="e.g. 172" class="field-input" />
            </div>
            <div>
              <label class="field-label">Current Weight (kg) *</label>
              <input v-model.number="form.personal.weight_kg" type="number" step="0.1" placeholder="e.g. 78.5" class="field-input" />
            </div>
          </div>

          <div>
            <label class="field-label">Email Address *</label>
            <input v-model="form.personal.email" type="email" placeholder="you@email.com" class="field-input" />
          </div>

          <div>
            <label class="field-label">WhatsApp / Contact Number *</label>
            <input v-model="form.personal.phone" type="tel" placeholder="+60 12-345 6789" class="field-input" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="field-label">Occupation</label>
              <input v-model="form.personal.occupation" type="text" placeholder="e.g. Engineer" class="field-input" />
            </div>
            <div>
              <label class="field-label">Nationality</label>
              <input v-model="form.personal.nationality" type="text" class="field-input" />
            </div>
          </div>

          <div>
            <label class="field-label">Working Schedule</label>
            <select v-model="form.personal.working_schedule" class="field-input">
              <option value="">Select schedule</option>
              <option v-for="ws in workingSchedules" :key="ws" :value="ws">{{ ws }}</option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="field-label">Preferred Language</label>
              <select v-model="form.personal.preferred_language" class="field-input">
                <option>English</option>
                <option>Mandarin (中文)</option>
                <option>Bahasa Melayu</option>
              </select>
            </div>
            <div>
              <label class="field-label">How did you find us?</label>
              <select v-model="form.personal.referral_source" class="field-input">
                <option value="">Select</option>
                <option>Instagram / TikTok</option>
                <option>Facebook</option>
                <option>Friend Referral</option>
                <option>Google Search</option>
                <option>Other</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Optional Body Measurements & InBody -->
        <div class="pt-4 border-t border-brand-charcoal/10 space-y-3">
          <div>
            <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Body Measurements & InBody</h3>
            <p class="text-[11px] text-brand-muted">No InBody report? No problem — you can still start your plan.</p>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="field-label">Waist (cm)</label>
              <input v-model.number="form.personal.waist_cm" type="number" step="0.1" placeholder="Optional" class="field-input" />
            </div>
            <div>
              <label class="field-label">Hip (cm)</label>
              <input v-model.number="form.personal.hip_cm" type="number" step="0.1" placeholder="Optional" class="field-input" />
            </div>
          </div>

          <div>
            <label class="field-label">Do you have an InBody report?</label>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="opt in (['Yes', 'No'] as const)"
                :key="opt"
                type="button"
                @click="form.personal.has_inbody = opt"
                :class="form.personal.has_inbody === opt ? 'pill-active' : 'pill-idle'"
              >
                {{ opt }}
              </button>
            </div>
          </div>

          <div v-if="form.personal.has_inbody === 'Yes'" class="grid grid-cols-3 gap-2">
            <div>
              <label class="field-label">Body Fat %</label>
              <input v-model.number="form.personal.body_fat_pct" type="number" step="0.1" placeholder="%" class="field-input" />
            </div>
            <div>
              <label class="field-label">Muscle (kg)</label>
              <input v-model.number="form.personal.skeletal_muscle_kg" type="number" step="0.1" placeholder="kg" class="field-input" />
            </div>
            <div>
              <label class="field-label">Visceral Fat</label>
              <input v-model.number="form.personal.visceral_fat_level" type="number" placeholder="Lvl" class="field-input" />
            </div>
          </div>
        </div>
      </div>

      <!-- STEP 2: DAILY LIFESTYLE -->
      <div v-if="currentStep === 2" class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-4 shadow-sm">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Usual Wake Time</label>
            <input v-model="form.lifestyle.wake_time" type="time" class="field-input" />
          </div>
          <div>
            <label class="field-label">Usual Bed Time</label>
            <input v-model="form.lifestyle.bed_time" type="time" class="field-input" />
          </div>
        </div>

        <div>
          <label class="field-label">Daily Activity Level *</label>
          <div class="space-y-2">
            <button
              v-for="act in activityLevels"
              :key="act.label"
              type="button"
              @click="form.lifestyle.activity_level = act.label"
              class="w-full text-left p-3 rounded-2xl border transition-all"
              :class="form.lifestyle.activity_level === act.label
                ? 'bg-brand-accent/10 border-brand-accent text-brand-charcoal'
                : 'bg-brand-dark border-brand-charcoal/10 text-brand-charcoal/80'"
            >
              <p class="font-bold text-xs">{{ act.label }}</p>
              <p class="text-[11px] text-brand-muted">{{ act.desc }}</p>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Sitting Hours / Day</label>
            <select v-model="form.lifestyle.sitting_hours" class="field-input">
              <option>Less than 4 hours</option>
              <option>4–6 hours</option>
              <option>6–8 hours</option>
              <option>8–10 hours</option>
              <option>10+ hours</option>
            </select>
          </div>
          <div>
            <label class="field-label">Approx. Daily Steps</label>
            <select v-model="form.lifestyle.daily_steps" class="field-input">
              <option>Under 3,000 steps</option>
              <option>3,000 – 5,000 steps</option>
              <option>5,000 – 8,000 steps</option>
              <option>8,000 – 10,000 steps</option>
              <option>10,000+ steps</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Walk Regularly?</label>
            <div class="grid grid-cols-2 gap-1.5">
              <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.lifestyle.walks_regularly = o" :class="form.lifestyle.walks_regularly === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
            </div>
          </div>
          <div>
            <label class="field-label">Use Fitness Tracker?</label>
            <div class="grid grid-cols-2 gap-1.5">
              <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.lifestyle.uses_tracker = o" :class="form.lifestyle.uses_tracker === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
            </div>
          </div>
        </div>

        <div>
          <div class="flex justify-between items-center mb-1">
            <label class="field-label mb-0">Daily Stress Level (1–10)</label>
            <span class="font-mono font-bold text-xs text-brand-accent">{{ form.lifestyle.stress_level }} / 10</span>
          </div>
          <input v-model.number="form.lifestyle.stress_level" type="range" min="1" max="10" class="w-full accent-brand-accent" />
        </div>

        <div>
          <div class="flex justify-between items-center mb-1">
            <label class="field-label mb-0">Current Energy Level (1–10)</label>
            <span class="font-mono font-bold text-xs text-brand-accent">{{ form.lifestyle.energy_level }} / 10</span>
          </div>
          <input v-model.number="form.lifestyle.energy_level" type="range" min="1" max="10" class="w-full accent-brand-accent" />
        </div>

        <div>
          <label class="field-label">Travel Frequency (Work / Holidays)</label>
          <select v-model="form.lifestyle.travel_frequency" class="field-input">
            <option>Rarely</option>
            <option>Once every few months</option>
            <option>Monthly</option>
            <option>Weekly / Frequently</option>
          </select>
        </div>

        <div>
          <label class="field-label">Biggest Lifestyle Challenges (Select all that apply)</label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="item in lifestyleChallenges"
              :key="item"
              type="button"
              @click="toggleArrayItem(form.lifestyle.challenges, item)"
              :class="form.lifestyle.challenges.includes(item) ? 'chip-active' : 'chip-idle'"
            >
              {{ item }}
            </button>
          </div>
        </div>
      </div>

      <!-- STEP 3: NUTRITION & EATING HABITS -->
      <div v-if="currentStep === 3" class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-4 shadow-sm">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Meals / Day</label>
            <select v-model="form.nutrition.meals_per_day" class="field-input">
              <option>1–2 meals</option>
              <option>3 meals</option>
              <option>4+ meals</option>
              <option>Irregular</option>
            </select>
          </div>
          <div>
            <label class="field-label">First Meal Time</label>
            <input v-model="form.nutrition.first_meal_time" type="time" class="field-input" />
          </div>
        </div>

        <div>
          <label class="field-label">Do you usually eat breakfast?</label>
          <div class="grid grid-cols-3 gap-2">
            <button v-for="o in (['Yes', 'No', 'Sometimes'] as const)" :key="o" type="button" @click="form.nutrition.eats_breakfast = o" :class="form.nutrition.eats_breakfast === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Eat Outside Frequency</label>
            <select v-model="form.nutrition.eat_out_frequency" class="field-input">
              <option>Rarely</option>
              <option>1–2 times / week</option>
              <option>3–5 times / week</option>
              <option>Almost daily</option>
            </select>
          </div>
          <div>
            <label class="field-label">Water Intake / Day</label>
            <select v-model="form.nutrition.water_intake" class="field-input">
              <option>Under 1.0 L</option>
              <option>1.0 – 1.5 L</option>
              <option>1.5 – 2.0 L</option>
              <option>2.0 – 3.0 L</option>
              <option>3.0 L+</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Fast Food</label>
            <select v-model="form.nutrition.fast_food_frequency" class="field-input">
              <option>Rarely / Never</option>
              <option>1–2 times / week</option>
              <option>3+ times / week</option>
            </select>
          </div>
          <div>
            <label class="field-label">Sugary Drinks</label>
            <select v-model="form.nutrition.sugary_drinks_frequency" class="field-input">
              <option>Rarely / Never</option>
              <option>1–2 times / week</option>
              <option>3–5 times / week</option>
              <option>Daily</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Track Calories?</label>
            <div class="grid grid-cols-2 gap-1.5">
              <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.nutrition.tracks_calories = o" :class="form.nutrition.tracks_calories === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
            </div>
          </div>
          <div>
            <label class="field-label">Track Protein?</label>
            <div class="grid grid-cols-2 gap-1.5">
              <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.nutrition.tracks_protein = o" :class="form.nutrition.tracks_protein === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
            </div>
          </div>
        </div>

        <div>
          <label class="field-label">Dietary Pattern</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="d in dietaryPatterns" :key="d" type="button" @click="toggleArrayItem(form.nutrition.dietary_patterns, d)" :class="form.nutrition.dietary_patterns.includes(d) ? 'chip-active' : 'chip-idle'">{{ d }}</button>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-3">
          <div>
            <label class="field-label">Food Allergies / Intolerances</label>
            <input v-model="form.nutrition.food_allergies" type="text" placeholder="e.g. Seafood, lactose, nuts (or None)" class="field-input" />
          </div>
          <div>
            <label class="field-label">Current Supplements</label>
            <input v-model="form.nutrition.supplements" type="text" placeholder="e.g. Whey protein, creatine, multivitamin" class="field-input" />
          </div>
        </div>

        <div>
          <label class="field-label">Biggest Nutrition Challenges</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="c in nutritionChallenges" :key="c" type="button" @click="toggleArrayItem(form.nutrition.challenges, c)" :class="form.nutrition.challenges.includes(c) ? 'chip-active' : 'chip-idle'">{{ c }}</button>
          </div>
        </div>

        <!-- Daily Food Record -->
        <div class="pt-4 border-t border-brand-charcoal/10 space-y-2.5">
          <div>
            <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Typical Daily Food Record</h3>
            <p class="text-[11px] text-brand-muted">Helps Coach Yondy tailor realistic meals — no extreme crash dieting.</p>
          </div>
          <input v-model="form.nutrition.food_record_breakfast" type="text" placeholder="Breakfast — What do you usually eat?" class="field-input" />
          <input v-model="form.nutrition.food_record_lunch" type="text" placeholder="Lunch — What do you usually eat?" class="field-input" />
          <input v-model="form.nutrition.food_record_dinner" type="text" placeholder="Dinner — What do you usually eat?" class="field-input" />
          <input v-model="form.nutrition.food_record_snacks" type="text" placeholder="Snacks — What do you usually snack on?" class="field-input" />
          <input v-model="form.nutrition.food_record_drinks" type="text" placeholder="Drinks — Coffee, teh tarik, boba, water, etc." class="field-input" />
          <p class="text-[10px] text-brand-accent bg-brand-accent/10 p-2.5 rounded-xl">
            Tip: After submitting, log 2–3 days of meals (including 1 weekend day) using the <strong>AI Meals</strong> tab so your coach can see real portions.
          </p>
        </div>
      </div>

      <!-- STEP 4: EXERCISE & FITNESS -->
      <div v-if="currentStep === 4" class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-4 shadow-sm">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Exercised Regularly Before?</label>
            <div class="grid grid-cols-2 gap-1.5">
              <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.fitness.exercised_before = o" :class="form.fitness.exercised_before === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
            </div>
          </div>
          <div>
            <label class="field-label">Gym Access?</label>
            <div class="grid grid-cols-2 gap-1.5">
              <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.fitness.has_gym_access = o" :class="form.fitness.has_gym_access === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Current Strength?</label>
            <div class="grid grid-cols-2 gap-1.5">
              <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.fitness.does_strength = o" :class="form.fitness.does_strength === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
            </div>
          </div>
          <div>
            <label class="field-label">Current Cardio?</label>
            <div class="grid grid-cols-2 gap-1.5">
              <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.fitness.does_cardio = o" :class="form.fitness.does_cardio === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
            </div>
          </div>
        </div>

        <div>
          <label class="field-label">Available Equipment</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="eq in equipmentOptions" :key="eq" type="button" @click="toggleArrayItem(form.fitness.available_equipment, eq)" :class="form.fitness.available_equipment.includes(eq) ? 'chip-active' : 'chip-idle'">{{ eq }}</button>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Realistic Training Days / Wk</label>
            <select v-model="form.fitness.realistic_days_per_week" class="field-input">
              <option>2 Days</option>
              <option>3 Days</option>
              <option>4 Days</option>
              <option>5 Days</option>
              <option>6 Days</option>
            </select>
          </div>
          <div>
            <label class="field-label">Time / Workout</label>
            <select v-model="form.fitness.realistic_time_per_workout" class="field-input">
              <option>20–30 mins</option>
              <option>30–45 mins</option>
              <option>45–60 mins</option>
              <option>60+ mins</option>
            </select>
          </div>
        </div>

        <div class="p-3 bg-brand-dark border border-brand-charcoal/10 rounded-2xl flex items-center justify-between text-xs">
          <span class="text-brand-muted">Preliminary Split Reference:</span>
          <span class="font-bold text-brand-accent">{{ splitRecommendation }}</span>
        </div>

        <div>
          <label class="field-label">Exercises You Enjoy</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="ex in exerciseTypes" :key="ex" type="button" @click="toggleArrayItem(form.fitness.enjoyed_exercises, ex)" :class="form.fitness.enjoyed_exercises.includes(ex) ? 'chip-active' : 'chip-idle'">{{ ex }}</button>
          </div>
        </div>

        <div>
          <label class="field-label">Exercises You Dislike</label>
          <input v-model="form.fitness.disliked_exercises" type="text" placeholder="e.g. Burpees, long treadmill running" class="field-input" />
        </div>

        <div>
          <label class="field-label">What usually stops you from staying consistent?</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="b in consistencyBarriers" :key="b" type="button" @click="toggleArrayItem(form.fitness.consistency_barriers, b)" :class="form.fitness.consistency_barriers.includes(b) ? 'chip-active' : 'chip-idle'">{{ b }}</button>
          </div>
        </div>
      </div>

      <!-- STEP 5: SLEEP & RECOVERY -->
      <div v-if="currentStep === 5" class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-4 shadow-sm">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Avg Sleep / Night</label>
            <select v-model="form.sleep_recovery.sleep_hours" class="field-input">
              <option>Under 5 hours</option>
              <option>5–6 hours</option>
              <option>6–7 hours</option>
              <option>7–8 hours</option>
              <option>8+ hours</option>
            </select>
          </div>
          <div>
            <label class="field-label">Recovery After Workouts</label>
            <select v-model="form.sleep_recovery.recovery_time" class="field-input">
              <option>Same day</option>
              <option>1–2 days</option>
              <option>3+ days</option>
            </select>
          </div>
        </div>

        <div>
          <div class="flex justify-between items-center mb-1">
            <label class="field-label mb-0">Sleep Quality (1–10)</label>
            <span class="font-mono font-bold text-xs text-brand-accent">{{ form.sleep_recovery.sleep_quality }} / 10</span>
          </div>
          <input v-model.number="form.sleep_recovery.sleep_quality" type="range" min="1" max="10" class="w-full accent-brand-accent" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Wake Up Frequently?</label>
            <div class="grid grid-cols-2 gap-1.5">
              <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.sleep_recovery.wakes_at_night = o" :class="form.sleep_recovery.wakes_at_night === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
            </div>
          </div>
          <div>
            <label class="field-label">Frequent Soreness?</label>
            <div class="grid grid-cols-2 gap-1.5">
              <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.sleep_recovery.frequent_soreness = o" :class="form.sleep_recovery.frequent_soreness === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
            </div>
          </div>
        </div>

        <div>
          <label class="field-label">Feel Refreshed on Waking?</label>
          <div class="grid grid-cols-3 gap-2">
            <button v-for="o in (['Yes', 'No', 'Sometimes'] as const)" :key="o" type="button" @click="form.sleep_recovery.feels_refreshed = o" :class="form.sleep_recovery.feels_refreshed === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
          </div>
        </div>

        <div>
          <label class="field-label">What affects your recovery most?</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="r in recoveryChallenges" :key="r" type="button" @click="toggleArrayItem(form.sleep_recovery.recovery_challenges, r)" :class="form.sleep_recovery.recovery_challenges.includes(r) ? 'chip-active' : 'chip-idle'">{{ r }}</button>
          </div>
        </div>
      </div>

      <!-- STEP 6: HEALTH HISTORY, GOALS & COMMITMENT -->
      <div v-if="currentStep === 6" class="space-y-4">
        <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-3 shadow-sm">
          <div>
            <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">A. Health Information</h3>
            <p class="text-[11px] text-brand-muted">Answer honestly so Coach Yondy can keep your program safe.</p>
          </div>

          <div
            v-for="hq in healthQuestions"
            :key="hq.key"
            class="flex items-center justify-between gap-3 py-2 border-b border-brand-charcoal/5 last:border-0"
          >
            <span class="text-xs text-brand-charcoal leading-snug">{{ hq.label }}</span>
            <div class="flex items-center gap-1 shrink-0">
              <button
                v-for="opt in (hq.allowNA ? ['Yes', 'No', 'Not applicable'] : ['Yes', 'No'])"
                :key="opt"
                type="button"
                @click="(form.health_and_goals as any)[hq.key] = opt"
                class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all"
                :class="(form.health_and_goals as any)[hq.key] === opt
                  ? (opt === 'Yes' ? 'bg-amber-600 text-white border-amber-600' : 'bg-brand-earth text-white border-brand-earth')
                  : 'bg-brand-dark text-brand-charcoal/70 border-brand-charcoal/15'"
              >
                {{ opt === 'Not applicable' ? 'N/A' : opt }}
              </button>
            </div>
          </div>

          <div v-if="hasHealthFlags" class="p-3 bg-amber-50 border border-amber-300 rounded-2xl text-[11px] text-amber-900">
            <strong>Coach Review Triggered:</strong> Since you answered "Yes" above, you'll be asked to share brief details on the next step for Coach Yondy to review.
          </div>

          <div>
            <label class="field-label">Anything else about your health or injuries?</label>
            <textarea v-model="form.health_and_goals.health_notes" rows="2" placeholder="Optional notes..." class="field-input"></textarea>
          </div>
        </div>

        <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-4 shadow-sm">
          <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">B. Fitness Goals & Commitment</h3>

          <div>
            <label class="field-label">Primary Fitness Goal *</label>
            <div class="flex flex-wrap gap-2">
              <button v-for="g in primaryGoals" :key="g" type="button" @click="form.health_and_goals.primary_goal = g" :class="form.health_and_goals.primary_goal === g ? 'chip-active' : 'chip-idle'">{{ g }}</button>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="field-label">Target Weight (kg)</label>
              <input v-model.number="form.health_and_goals.target_weight_kg" type="number" step="0.1" placeholder="e.g. 68" class="field-input" />
            </div>
            <div>
              <label class="field-label">Desired Body Fat %</label>
              <input v-model.number="form.health_and_goals.desired_body_fat_pct" type="number" step="0.1" placeholder="Optional" class="field-input" />
            </div>
          </div>

          <div>
            <label class="field-label">Why do you want to achieve this goal?</label>
            <textarea v-model="form.health_and_goals.goal_why" rows="2" placeholder="e.g. More energy for family, feel confident, improve health markers" class="field-input"></textarea>
          </div>

          <div>
            <label class="field-label">Preferred Coaching Duration *</label>
            <div class="grid grid-cols-3 gap-2">
              <button
                v-for="dur in (['3 Months', '6 Months', '12 Months'] as const)"
                :key="dur"
                type="button"
                @click="form.health_and_goals.preferred_duration = dur"
                class="p-2.5 rounded-2xl border text-center transition-all"
                :class="form.health_and_goals.preferred_duration === dur
                  ? 'bg-brand-earth text-white border-brand-earth'
                  : 'bg-brand-dark text-brand-charcoal border-brand-charcoal/15'"
              >
                <p class="font-heading font-black text-sm">{{ dur }}</p>
              </button>
            </div>
          </div>

          <div>
            <div class="flex justify-between items-center mb-1">
              <label class="field-label mb-0">Commitment Level (1–10)</label>
              <span class="font-mono font-bold text-xs text-brand-accent">{{ form.health_and_goals.commitment_level }} / 10</span>
            </div>
            <input v-model.number="form.health_and_goals.commitment_level" type="range" min="1" max="10" class="w-full accent-brand-accent" />
          </div>

          <div>
            <label class="field-label">Support Expected from Coach</label>
            <div class="flex flex-wrap gap-2">
              <button v-for="s in supportOptions" :key="s" type="button" @click="toggleArrayItem(form.health_and_goals.expected_support, s)" :class="form.health_and_goals.expected_support.includes(s) ? 'chip-active' : 'chip-idle'">{{ s }}</button>
            </div>
          </div>
        </div>
      </div>

      <!-- STEP 7: FORM 02 — PAR-Q+ HEALTH SCREENING & PDPA CONSENT -->
      <div v-if="currentStep === 7" class="space-y-4">
        <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-3 shadow-sm">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Official PAR-Q+ Screening</h3>
              <p class="text-[11px] text-brand-muted">Standard pre-participation health screening. Answer Yes or No to all 7 questions.</p>
            </div>
            <a href="https://eparmedx.com/" target="_blank" rel="noopener" class="text-[10px] font-bold text-brand-accent underline shrink-0">PAR-Q+ Info</a>
          </div>

          <div
            v-for="pq in parqQuestions"
            :key="pq.key"
            class="p-3 bg-brand-dark rounded-2xl border border-brand-charcoal/10 space-y-2"
          >
            <p class="text-xs text-brand-charcoal leading-snug">{{ pq.label }}</p>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="opt in (['No', 'Yes'] as const)"
                :key="opt"
                type="button"
                @click="screening.parq_answers[pq.key] = opt"
                class="py-1.5 rounded-xl text-xs font-bold border transition-all"
                :class="screening.parq_answers[pq.key] === opt
                  ? (opt === 'Yes' ? 'bg-amber-600 text-white border-amber-600' : 'bg-brand-earth text-white border-brand-earth')
                  : 'bg-brand-cream text-brand-charcoal/70 border-brand-charcoal/15'"
              >
                {{ opt }}
              </button>
            </div>
          </div>

          <div v-if="hasHealthFlags || parqFlagged" class="p-3.5 bg-amber-50 border border-amber-300 rounded-2xl space-y-2">
            <p class="text-xs font-bold text-amber-900 flex items-center gap-1.5">
              <Icon name="ph:warning-bold" class="w-4 h-4 shrink-0" />
              Additional Health Details Required *
            </p>
            <p class="text-[11px] text-amber-800">
              Please describe the condition, injury, or medication so Coach Yondy can review and advise if medical clearance is needed.
            </p>
            <textarea
              v-model="screening.health_details"
              rows="3"
              placeholder="Describe condition, timeline, doctor's advice, or current symptoms..."
              class="w-full bg-white border border-amber-300 rounded-xl p-2.5 text-xs text-brand-charcoal focus:outline-none focus:border-amber-600"
            ></textarea>
          </div>
        </div>

        <!-- Safety Acknowledgements -->
        <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-2.5 shadow-sm">
          <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Safety & Remote Coaching Acknowledgements *</h3>
          <label class="check-row"><input v-model="screening.acknowledgements.info_accurate" type="checkbox" class="mt-0.5 accent-brand-accent" /><span>I confirm all information provided is accurate and complete.</span></label>
          <label class="check-row"><input v-model="screening.acknowledgements.notify_changes" type="checkbox" class="mt-0.5 accent-brand-accent" /><span>I agree to inform my coach immediately of any changes in my health.</span></label>
          <label class="check-row"><input v-model="screening.acknowledgements.not_medical_treatment" type="checkbox" class="mt-0.5 accent-brand-accent" /><span>I understand online personal training is not medical diagnosis or treatment.</span></label>
          <label class="check-row"><input v-model="screening.acknowledgements.stop_if_symptoms" type="checkbox" class="mt-0.5 accent-brand-accent" /><span>I will stop exercising immediately if unusual symptoms (chest pain, dizziness, sharp pain) occur and seek medical attention.</span></label>
          <label class="check-row"><input v-model="screening.acknowledgements.remote_coaching_limits" type="checkbox" class="mt-0.5 accent-brand-accent" /><span>I understand the limits of remote coaching and the importance of following form instructions.</span></label>
          <label class="check-row"><input v-model="screening.acknowledgements.accurate_progress_reporting" type="checkbox" class="mt-0.5 accent-brand-accent" /><span>I agree to provide honest weekly check-in and progress data.</span></label>
        </div>

        <!-- Separate Malaysia PDPA Consents -->
        <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-2.5 shadow-sm">
          <div>
            <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Privacy & Photo Consents (PDPA)</h3>
            <p class="text-[11px] text-brand-muted">Your health data is restricted to your coach. Marketing photo consent is completely optional.</p>
          </div>
          <label class="check-row"><input v-model="screening.consents.coaching_data" type="checkbox" class="mt-0.5 accent-brand-accent" /><span><strong>[Required]</strong> I consent to Endure Fitness collecting and using my personal data for online coaching.</span></label>
          <label class="check-row"><input v-model="screening.consents.health_records" type="checkbox" class="mt-0.5 accent-brand-accent" /><span><strong>[Required]</strong> I consent to secure storage of my health & fitness assessment records.</span></label>
          <label class="check-row"><input v-model="screening.consents.private_progress_photos" type="checkbox" class="mt-0.5 accent-brand-accent" /><span><strong>[Required]</strong> I consent to optional progress photos being stored strictly for private coaching review.</span></label>
          <label class="check-row bg-brand-dark p-2.5 rounded-xl border border-brand-charcoal/10">
            <input v-model="screening.consents.marketing_photos_optional" type="checkbox" class="mt-0.5 accent-brand-accent" />
            <span><strong>[Optional]</strong> I voluntarily allow Endure Fitness to feature my before-and-after transformation photos for marketing. (Not required for coaching.)</span>
          </label>
        </div>
      </div>

      <!-- Bottom Wizard Navigation -->
      <div class="flex items-center justify-between gap-3 pt-1">
        <button
          v-if="currentStep > 1"
          type="button"
          @click="prevStep"
          class="px-5 py-3 rounded-2xl bg-brand-cream border border-brand-charcoal/15 text-brand-charcoal font-bold text-xs active:scale-95 transition-all"
        >
          Back
        </button>
        <div v-else></div>

        <button
          v-if="currentStep < totalSteps"
          type="button"
          @click="nextStep"
          class="flex-1 bg-brand-earth text-white font-heading font-black text-sm uppercase tracking-wider py-3.5 px-6 rounded-2xl hover:bg-brand-accent active:scale-98 transition-all shadow-md flex items-center justify-center gap-2"
        >
          <span>Continue to Step {{ currentStep + 1 }}</span>
          <Icon name="ph:arrow-right-bold" class="w-4 h-4" />
        </button>

        <button
          v-else
          type="button"
          @click="submitAll"
          class="flex-1 bg-brand-accent text-white font-heading font-black text-sm uppercase tracking-wider py-3.5 px-6 rounded-2xl hover:bg-brand-earth active:scale-98 transition-all shadow-md flex items-center justify-center gap-2"
        >
          <Icon name="ph:check-circle-bold" class="w-4 h-4" />
          <span>Submit Onboarding & PAR-Q+</span>
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.field-label {
  @apply block text-[11px] font-bold text-brand-charcoal/80 mb-1;
}
.field-input {
  @apply w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2.5 text-xs text-brand-charcoal placeholder-brand-charcoal/40 focus:outline-none focus:border-brand-accent;
}
.pill-active {
  @apply py-2 px-3 rounded-xl text-xs font-bold bg-brand-earth text-white border border-brand-earth transition-all;
}
.pill-idle {
  @apply py-2 px-3 rounded-xl text-xs font-bold bg-brand-dark text-brand-charcoal/75 border border-brand-charcoal/15 transition-all;
}
.chip-active {
  @apply px-3 py-1.5 rounded-full text-[11px] font-bold bg-brand-accent text-white border border-brand-accent transition-all;
}
.chip-idle {
  @apply px-3 py-1.5 rounded-full text-[11px] font-medium bg-brand-dark text-brand-charcoal/80 border border-brand-charcoal/15 transition-all;
}
.check-row {
  @apply flex items-start gap-2.5 text-xs text-brand-charcoal leading-snug cursor-pointer;
}
</style>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useEndureStore, type ClientAssessment, type HealthScreening } from '~/composables/useEndureStore'
import { useAuth } from '~/composables/useAuth'

definePageMeta({
  layout: false,
  middleware: ['auth']
})

useHead({
  title: 'Personalised Blueprint Setup | Endure Fitness Online PT'
})

const store = useEndureStore()
const auth = useAuth()

const DRAFT_KEY = 'endure_stage1_onboarding_draft_v1'
const totalSteps = 7
const currentStep = ref(0) // 0 = Welcome Splash, 1..7 = Form 01 + Form 02
const slideDirection = ref<'slide-forward' | 'slide-backward'>('slide-forward')
const validationError = ref('')
const submitting = ref(false)
const submittedResult = ref<{ status: string } | null>(null)

const stepMeta = [
  { num: 1, tag: 'Step 1 of 7 · Profile', title: 'Tell Us About You', subtitle: 'Your baseline stats help Coach Yondy calculate your exact targets.' },
  { num: 2, tag: 'Step 2 of 7 · Lifestyle', title: 'Your Daily Rhythm', subtitle: 'Work hours, daily steps, and stress shape a realistic fat-loss plan.' },
  { num: 3, tag: 'Step 3 of 7 · Nutrition', title: 'Eating Habits & Food', subtitle: 'We build around foods you actually enjoy — no crash dieting.' },
  { num: 4, tag: 'Step 4 of 7 · Training', title: 'Fitness & Equipment', subtitle: 'Tailored to your gym access, schedule, and exercise preferences.' },
  { num: 5, tag: 'Step 5 of 7 · Recovery', title: 'Sleep & Recovery', subtitle: 'Results happen when you recover as well as you train.' },
  { num: 6, tag: 'Step 6 of 7 · Goals', title: 'Health & Your Goal', subtitle: 'Share any medical notes and define your 3, 6, or 12-month target.' },
  { num: 7, tag: 'Step 7 of 7 · Safety', title: 'PAR-Q+ & Privacy', subtitle: 'Official pre-exercise safety screening & Malaysia PDPA consents.' }
]

const createDefaultAssessment = (): Omit<ClientAssessment, 'client_id' | 'submitted_at' | 'has_health_flags'> => ({
  personal: {
    full_name: auth.authProfile.value?.full_name || store.activeClient.value?.full_name || '',
    gender: '',
    dob: '',
    age: null,
    height_cm: null,
    weight_kg: null,
    email: auth.authUser.value?.email || '',
    phone: auth.authProfile.value?.phone_number || store.activeClient.value?.phone_number || '',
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
    energy_level: 6,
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

onMounted(() => {
  const existingAssessment = store.activeClientAssessment.value
  const existingScreening = store.activeClientScreening.value
  if (existingAssessment && existingScreening) {
    const { client_id: _c, submitted_at: _s, has_health_flags: _h, ...restAssessment } = existingAssessment
    const { client_id: _sc, submitted_at: _ss, clearance_status: _cs, parq_flagged: _pf, coach_review_notes: _crn, reviewed_at: _ra, ...restScreening } = existingScreening
    form.value = JSON.parse(JSON.stringify(restAssessment))
    screening.value = JSON.parse(JSON.stringify(restScreening))
    currentStep.value = 1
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

  if (auth.authUser.value?.email && !form.value.personal.email) {
    form.value.personal.email = auth.authUser.value.email
  }
  if (auth.authProfile.value?.full_name && !form.value.personal.full_name) {
    form.value.personal.full_name = auth.authProfile.value.full_name
  }
})

watch([form, screening, currentStep], () => {
  if (typeof window !== 'undefined' && !submittedResult.value && currentStep.value > 0) {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({
      form: form.value,
      screening: screening.value,
      step: currentStep.value
    }))
  }
}, { deep: true })

// Live BMI helper with exact color-coded BMI Table category & level
const liveBmiInfo = computed(() => {
  const h = form.value.personal.height_cm
  const w = form.value.personal.weight_kg
  if (!h || !w || h < 100 || w < 25) return null
  const value = Number((w / Math.pow(h / 100, 2)).toFixed(1))

  if (value < 18.5) {
    return {
      value: value.toFixed(1),
      category: 'Underweight',
      level: 'Low',
      range: '< 18.5',
      cardClass: 'bg-sky-500 text-white border-sky-600',
      badgeClass: 'bg-white/20 text-white',
      barIndex: 0
    }
  }
  if (value < 25.0) {
    return {
      value: value.toFixed(1),
      category: 'Normal Weight',
      level: 'Ideal',
      range: '18.5 – 24.9',
      cardClass: 'bg-emerald-500 text-white border-emerald-600',
      badgeClass: 'bg-white/20 text-white',
      barIndex: 1
    }
  }
  if (value < 30.0) {
    return {
      value: value.toFixed(1),
      category: 'Overweight',
      level: 'High',
      range: '25.0 – 29.9',
      cardClass: 'bg-amber-400 text-amber-950 border-amber-500',
      badgeClass: 'bg-amber-950/15 text-amber-950',
      barIndex: 2
    }
  }
  if (value < 40.0) {
    return {
      value: value.toFixed(1),
      category: 'Obese',
      level: 'Very High',
      range: '30.0 – 39.9',
      cardClass: 'bg-orange-500 text-white border-orange-600',
      badgeClass: 'bg-white/20 text-white',
      barIndex: 3
    }
  }
  return {
    value: value.toFixed(1),
    category: 'Morbidly Obese',
    level: 'Extremely High',
    range: '≥ 40.0',
    cardClass: 'bg-red-600 text-white border-red-700',
    badgeClass: 'bg-white/20 text-white',
    barIndex: 4
  }
})

const workingSchedules = ['Regular office hours (9am–6pm)', 'Shift work', 'Work from home', 'Freelance / Self-employed', 'Student', 'Others']
const activityLevels = [
  { label: 'Sedentary', desc: 'Mostly sitting, desk job, little movement', icon: 'ph:chair-fill' },
  { label: 'Lightly Active', desc: 'Some daily walking & light movement', icon: 'ph:footprints-fill' },
  { label: 'Moderately Active', desc: 'Regular walking & active daily routine', icon: 'ph:person-simple-walk-fill' },
  { label: 'Very Active', desc: 'Physically demanding work or high movement', icon: 'ph:lightning-fill' }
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
const primaryGoals = ['Fat Loss', 'Discipline & Consistency', 'Weight Loss', 'Muscle Building', 'Body Recomposition', 'Improve Fitness & Stamina', 'Improve Strength', 'Improve Overall Health']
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
  { key: 'medical_conditions', label: 'Any known medical conditions?' },
  { key: 'heart_history', label: 'History of heart or cardiovascular conditions?' },
  { key: 'blood_pressure', label: 'High or low blood pressure?' },
  { key: 'diabetes', label: 'Diabetes or blood sugar-related conditions?' },
  { key: 'asthma', label: 'Asthma or breathing-related conditions?' },
  { key: 'chest_pain_dizziness', label: 'Chest pain, dizziness, or fainting during activity?' },
  { key: 'injuries_chronic_pain', label: 'Any current injuries or chronic pain?' },
  { key: 'recent_surgery_12m', label: 'Surgery in the past 12 months?' },
  { key: 'prescribed_medication', label: 'Currently taking prescribed medication?' },
  { key: 'doctor_limit_exercise', label: 'Advised by a doctor to limit exercise?' },
  { key: 'pregnant_postpartum', label: 'Pregnant or recently postpartum?', allowNA: true }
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

const hasHealthFlags = computed(() => healthQuestions.some(q => form.value.health_and_goals[q.key] === 'Yes'))
const parqFlagged = computed(() => Object.values(screening.value.parq_answers).some(v => v === 'Yes'))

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
      validationError.value = 'Please fill in Full Name, Gender, Email, and WhatsApp / Contact Number.'
      return false
    }
    if (!p.height_cm || p.height_cm < 100 || p.height_cm > 250 || !p.weight_kg || p.weight_kg < 25 || p.weight_kg > 300) {
      validationError.value = 'Please enter a valid Height (cm) and Current Weight (kg).'
      return false
    }
  }
  if (currentStep.value === 2 && !form.value.lifestyle.activity_level) {
    validationError.value = 'Please choose your Daily Activity Level.'
    return false
  }
  if (currentStep.value === 6 && (!form.value.health_and_goals.primary_goal || !form.value.health_and_goals.preferred_duration)) {
    validationError.value = 'Please choose your Primary Fitness Goal and Preferred Coaching Duration.'
    return false
  }
  if (currentStep.value === 7) {
    if ((hasHealthFlags.value || parqFlagged.value) && !screening.value.health_details.trim()) {
      validationError.value = 'Because you answered "Yes" to a health or PAR-Q+ question, please add brief details for Coach Yondy.'
      return false
    }
    if (!Object.values(screening.value.acknowledgements).every(Boolean)) {
      validationError.value = 'Please confirm all 6 safety & remote coaching acknowledgements.'
      return false
    }
    const c = screening.value.consents
    if (!c.coaching_data || !c.health_records || !c.private_progress_photos) {
      validationError.value = 'Please confirm the 3 required PDPA coaching consents (marketing consent is optional).'
      return false
    }
  }
  return true
}

const scrollToTop = () => {
  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
}

const startAssessment = () => {
  slideDirection.value = 'slide-forward'
  currentStep.value = 1
  scrollToTop()
}

const nextStep = () => {
  if (!validateCurrentStep()) return
  if (currentStep.value < totalSteps) {
    slideDirection.value = 'slide-forward'
    currentStep.value++
    scrollToTop()
  }
}

const prevStep = () => {
  validationError.value = ''
  if (currentStep.value > 0) {
    slideDirection.value = 'slide-backward'
    currentStep.value--
    scrollToTop()
  }
}

const submitAll = async () => {
  if (!validateCurrentStep()) return
  submitting.value = true

  try {
    const assessmentPayload = {
      ...form.value,
      has_health_flags: hasHealthFlags.value
    }
    const screeningPayload = {
      ...screening.value,
      parq_flagged: parqFlagged.value
    }

    const res = store.submitStage1Onboarding(assessmentPayload, screeningPayload)

    // Sync directly to Supabase if live auth is connected
    if (auth.isConfigured && auth.authUser.value) {
      await auth.markOnboardingCompleteInSupabase(
        assessmentPayload,
        screeningPayload,
        res.status === 'review_required' ? 'review_required' : 'pending'
      )
    }

    if (typeof window !== 'undefined') {
      localStorage.removeItem(DRAFT_KEY)
    }

    submittedResult.value = { status: res.status }
    scrollToTop()
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-brand-dark text-brand-charcoal flex flex-col">
    <!-- TOP STICKY LUXURY HEADER (Steps 1..7) -->
    <header
      v-if="currentStep > 0 && !submittedResult"
      class="sticky top-0 z-40 bg-brand-dark/90 backdrop-blur-xl border-b border-brand-charcoal/10 px-4 pt-3 pb-3"
    >
      <div class="max-w-md mx-auto space-y-2.5">
        <div class="flex items-center justify-between">
          <button
            type="button"
            @click="prevStep"
            class="w-9 h-9 rounded-full bg-brand-cream border border-brand-charcoal/10 flex items-center justify-center text-brand-charcoal hover:border-brand-accent active:scale-90 transition-all shadow-sm"
            aria-label="Go back"
          >
            <Icon name="ph:caret-left-bold" class="w-4 h-4" />
          </button>

          <span class="text-[11px] font-bold uppercase tracking-widest text-brand-accent">
            {{ stepMeta[currentStep - 1].tag }}
          </span>

          <NuxtLink
            v-if="store.activeClient.value?.health_status && store.activeClient.value.health_status !== 'not_submitted'"
            to="/client"
            class="w-9 h-9 rounded-full bg-brand-cream border border-brand-charcoal/10 flex items-center justify-center text-brand-charcoal/70 hover:text-brand-charcoal"
            title="Exit"
          >
            <Icon name="ph:x-bold" class="w-4 h-4" />
          </NuxtLink>
          <span v-else class="w-9 text-right font-mono text-[11px] font-bold text-brand-muted">
            {{ Math.round((currentStep / totalSteps) * 100) }}%
          </span>
        </div>

        <!-- 7-Segment Luxury Progress Bars -->
        <div class="grid grid-cols-7 gap-1.5">
          <div
            v-for="n in totalSteps"
            :key="n"
            class="h-1.5 rounded-full overflow-hidden bg-brand-charcoal/10"
          >
            <div
              class="h-full rounded-full transition-all duration-500 ease-out"
              :class="n <= currentStep ? 'bg-brand-earth w-full' : 'w-0'"
            ></div>
          </div>
        </div>
      </div>
    </header>

    <!-- MAIN CONTENT SHELL -->
    <main class="flex-1 w-full max-w-md mx-auto px-4 pt-5 pb-32 overflow-x-hidden">
      <!-- COMPLETION SCREEN -->
      <Transition name="fade-scale" appear>
        <div v-if="submittedResult" class="py-6 space-y-5">
          <div class="bg-brand-earth text-white rounded-[2rem] p-7 text-center space-y-4 shadow-xl relative overflow-hidden">
            <div class="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-brand-accent/30 blur-2xl"></div>
            <div class="w-16 h-16 rounded-2xl bg-white/15 border border-white/20 mx-auto flex items-center justify-center">
              <Icon
                :name="submittedResult.status === 'review_required' ? 'ph:shield-warning-fill' : 'ph:sparkle-fill'"
                class="w-8 h-8 text-brand-sand"
              />
            </div>
            <div class="space-y-1">
              <span class="text-[10px] font-bold uppercase tracking-widest text-brand-sand/85">Blueprint Received</span>
              <h1 class="font-heading font-black text-3xl uppercase tracking-tight">
                Welcome, {{ form.personal.full_name.split(' ')[0] || 'Athlete' }}
              </h1>
              <p class="text-xs text-white/80 leading-relaxed">
                Your Initial Assessment & PAR-Q+ are locked in. Coach Yondy now has everything needed to craft your personalised plan.
              </p>
            </div>
          </div>

          <!-- Personalised Snapshot Grid -->
          <div class="grid grid-cols-2 gap-3 text-xs">
            <div class="bg-brand-cream border border-brand-charcoal/10 rounded-2xl p-4 shadow-sm">
              <span class="text-[10px] uppercase font-bold text-brand-muted block">Primary Goal</span>
              <span class="font-heading font-black text-base text-brand-charcoal">{{ form.health_and_goals.primary_goal }}</span>
            </div>
            <div class="bg-brand-cream border border-brand-charcoal/10 rounded-2xl p-4 shadow-sm">
              <span class="text-[10px] uppercase font-bold text-brand-muted block">Coaching Plan</span>
              <span class="font-heading font-black text-base text-brand-accent">{{ form.health_and_goals.preferred_duration }}</span>
            </div>
            <div class="bg-brand-cream border border-brand-charcoal/10 rounded-2xl p-4 shadow-sm">
              <span class="text-[10px] uppercase font-bold text-brand-muted block">Suggested Split</span>
              <span class="font-bold text-brand-charcoal">{{ splitRecommendation }}</span>
            </div>
            <div class="bg-brand-cream border border-brand-charcoal/10 rounded-2xl p-4 shadow-sm">
              <span class="text-[10px] uppercase font-bold text-brand-muted block">Safety Status</span>
              <span class="font-bold" :class="submittedResult.status === 'review_required' ? 'text-amber-700' : 'text-emerald-700'">
                {{ submittedResult.status === 'review_required' ? 'Coach Review' : 'Pending Clearance' }}
              </span>
            </div>
          </div>

          <div
            class="p-4 rounded-2xl text-xs leading-relaxed border"
            :class="submittedResult.status === 'review_required'
              ? 'bg-amber-50 border-amber-300 text-amber-950'
              : 'bg-brand-cream border-brand-charcoal/10 text-brand-charcoal'"
          >
            {{ submittedResult.status === 'review_required'
              ? 'You flagged a health or PAR-Q+ item. Coach Yondy will personally review your notes and cover any medical clearance needed during your onboarding consultation.'
              : 'Next up: Coach Yondy will review your profile, schedule your 30–45 min consultation, and unlock your daily calories, macros & workouts.' }}
          </div>

          <NuxtLink
            to="/client"
            class="block w-full text-center bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-sm uppercase tracking-wider py-4 rounded-2xl shadow-lg transition-all active:scale-98"
          >
            Enter My Coaching Portal →
          </NuxtLink>
        </div>

        <!-- STEP 0: LUXURY WELCOME SPLASH -->
        <div v-else-if="currentStep === 0" class="min-h-[82vh] flex flex-col justify-between py-4 space-y-6">
          <div class="space-y-6">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <img src="/images/ef-logo-dark.svg" alt="EndurePT" class="w-10 h-10 rounded-2xl shadow-sm border border-brand-charcoal/10" />
                <div>
                  <span class="font-heading font-black text-base uppercase text-brand-charcoal block leading-none">EndurePT</span>
                  <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">Private Coaching</span>
                </div>
              </div>
              <span class="text-[10px] font-bold bg-brand-cream border border-brand-charcoal/10 px-3 py-1 rounded-full text-brand-muted">
                Est. 5–10 min
              </span>
            </div>

            <!-- Hero Luxury Card -->
            <div class="bg-brand-earth text-white rounded-[2rem] p-6 space-y-4 shadow-xl relative overflow-hidden">
              <div class="absolute -bottom-16 -right-12 w-48 h-48 rounded-full bg-brand-accent/40 blur-2xl"></div>
              <span class="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-white/10 text-brand-sand px-3 py-1 rounded-full">
                <Icon name="ph:sparkle-fill" class="w-3.5 h-3.5" />
                Personalised Blueprint
              </span>
              <h1 class="font-heading font-black text-4xl uppercase leading-[1.02] tracking-tight">
                Let's Build Your Body Transformation Plan
              </h1>
              <p class="text-xs text-white/80 leading-relaxed">
                Answer a few quick questions about your body, food habits, training & health so Coach Yondy can tailor your exact calories, macros, and workout split.
              </p>
            </div>

            <!-- 3 Pillars -->
            <div class="space-y-2.5">
              <div class="bg-brand-cream border border-brand-charcoal/10 rounded-2xl p-3.5 flex items-center gap-3.5 shadow-sm">
                <div class="w-10 h-10 rounded-xl bg-brand-accent/10 text-brand-accent flex items-center justify-center shrink-0">
                  <Icon name="ph:user-focus-fill" class="w-5 h-5" />
                </div>
                <div>
                  <p class="font-bold text-xs text-brand-charcoal">Body Stats & Daily Lifestyle</p>
                  <p class="text-[11px] text-brand-muted">Height, weight, schedule, steps & stress</p>
                </div>
              </div>

              <div class="bg-brand-cream border border-brand-charcoal/10 rounded-2xl p-3.5 flex items-center gap-3.5 shadow-sm">
                <div class="w-10 h-10 rounded-xl bg-brand-accent/10 text-brand-accent flex items-center justify-center shrink-0">
                  <Icon name="ph:bowl-food-fill" class="w-5 h-5" />
                </div>
                <div>
                  <p class="font-bold text-xs text-brand-charcoal">Nutrition & Training Preferences</p>
                  <p class="text-[11px] text-brand-muted">Real foods you enjoy + realistic workout days</p>
                </div>
              </div>

              <div class="bg-brand-cream border border-brand-charcoal/10 rounded-2xl p-3.5 flex items-center gap-3.5 shadow-sm">
                <div class="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center shrink-0">
                  <Icon name="ph:shield-check-fill" class="w-5 h-5" />
                </div>
                <div>
                  <p class="font-bold text-xs text-brand-charcoal">PAR-Q+ Safety & Private PDPA</p>
                  <p class="text-[11px] text-brand-muted">Your health data stays strictly between you & your coach</p>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            @click="startAssessment"
            class="w-full bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-base uppercase tracking-wider py-4 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <span>Let's Begin</span>
            <Icon name="ph:arrow-right-bold" class="w-5 h-5" />
          </button>
        </div>

        <!-- STEPS 1..7 WITH DIRECTIONAL SLIDE TRANSITION -->
        <div v-else class="space-y-4">
          <div v-if="validationError" class="p-3.5 bg-red-50 border border-red-300 text-red-800 rounded-2xl text-xs font-medium flex items-start gap-2 animate-fade-in-up">
            <Icon name="ph:warning-circle-fill" class="w-4 h-4 shrink-0 mt-0.5" />
            <span>{{ validationError }}</span>
          </div>

          <Transition :name="slideDirection" mode="out-in">
            <div :key="currentStep" class="space-y-5">
              <!-- Step Title Hero -->
              <div class="space-y-1">
                <h1 class="font-heading font-black text-3xl uppercase tracking-tight text-brand-charcoal leading-none">
                  {{ stepMeta[currentStep - 1].title }}
                </h1>
                <p class="text-xs text-brand-muted leading-relaxed">
                  {{ stepMeta[currentStep - 1].subtitle }}
                </p>
              </div>

              <!-- STEP 1: PERSONAL & BODY -->
              <div v-if="currentStep === 1" class="space-y-4">
                <div class="lux-card space-y-3.5">
                  <div>
                    <label class="field-label">Full Name *</label>
                    <input v-model="form.personal.full_name" type="text" placeholder="e.g. Alex Tan" class="field-input" />
                  </div>

                  <div>
                    <label class="field-label">Gender *</label>
                    <div class="grid grid-cols-2 gap-2.5">
                      <button
                        v-for="g in ['Male', 'Female']"
                        :key="g"
                        type="button"
                        @click="form.personal.gender = g"
                        :class="form.personal.gender === g ? 'pill-active' : 'pill-idle'"
                      >
                        {{ g }}
                      </button>
                    </div>
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div class="min-w-0">
                      <label class="field-label">Height (cm) *</label>
                      <input v-model.number="form.personal.height_cm" type="number" step="0.1" placeholder="172" class="field-input font-mono text-sm" />
                    </div>
                    <div class="min-w-0">
                      <label class="field-label">Current Weight (kg) *</label>
                      <input v-model.number="form.personal.weight_kg" type="number" step="0.1" placeholder="78.5" class="field-input font-mono text-sm" />
                    </div>
                  </div>

                  <!-- Dynamic Color-Coded BMI Snapshot -->
                  <div
                    v-if="liveBmiInfo"
                    class="rounded-2xl px-4 py-3.5 border shadow-sm space-y-2.5 transition-all duration-300"
                    :class="liveBmiInfo.cardClass"
                  >
                    <div class="flex items-center justify-between gap-2">
                      <div>
                        <span class="text-[10px] font-bold uppercase tracking-wider opacity-85 block">Baseline BMI Snapshot</span>
                        <div class="flex items-center gap-2 mt-0.5">
                          <span class="font-heading font-black text-lg uppercase leading-none">{{ liveBmiInfo.category }}</span>
                          <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full" :class="liveBmiInfo.badgeClass">
                            {{ liveBmiInfo.level }}
                          </span>
                        </div>
                      </div>
                      <div class="text-right">
                        <span class="font-mono font-black text-2xl leading-none block">{{ liveBmiInfo.value }}</span>
                        <span class="text-[10px] font-mono opacity-85">{{ liveBmiInfo.range }}</span>
                      </div>
                    </div>

                    <!-- 5-Zone Color Scale Indicator -->
                    <div class="grid grid-cols-5 gap-1 pt-0.5">
                      <div class="h-1.5 rounded-full bg-sky-300" :class="liveBmiInfo.barIndex === 0 ? 'ring-2 ring-white opacity-100' : 'opacity-40'"></div>
                      <div class="h-1.5 rounded-full bg-emerald-300" :class="liveBmiInfo.barIndex === 1 ? 'ring-2 ring-white opacity-100' : 'opacity-40'"></div>
                      <div class="h-1.5 rounded-full bg-yellow-300" :class="liveBmiInfo.barIndex === 2 ? 'ring-2 ring-amber-950 opacity-100' : 'opacity-40'"></div>
                      <div class="h-1.5 rounded-full bg-orange-300" :class="liveBmiInfo.barIndex === 3 ? 'ring-2 ring-white opacity-100' : 'opacity-40'"></div>
                      <div class="h-1.5 rounded-full bg-red-300" :class="liveBmiInfo.barIndex === 4 ? 'ring-2 ring-white opacity-100' : 'opacity-40'"></div>
                    </div>
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div class="min-w-0">
                      <label class="field-label">Age</label>
                      <input v-model.number="form.personal.age" type="number" min="15" max="90" placeholder="30" class="field-input font-mono" />
                    </div>
                    <div class="min-w-0">
                      <label class="field-label">Date of Birth</label>
                      <input v-model="form.personal.dob" type="date" class="field-input" />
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
                      <input v-model="form.personal.occupation" type="text" placeholder="e.g. Designer" class="field-input" />
                    </div>
                    <div>
                      <label class="field-label">Language</label>
                      <select v-model="form.personal.preferred_language" class="field-input">
                        <option>English</option>
                        <option>Mandarin (中文)</option>
                        <option>Bahasa Melayu</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label class="field-label">Working Schedule</label>
                    <select v-model="form.personal.working_schedule" class="field-input">
                      <option value="">Select schedule</option>
                      <option v-for="ws in workingSchedules" :key="ws" :value="ws">{{ ws }}</option>
                    </select>
                  </div>
                </div>

                <!-- Optional Measurements & InBody -->
                <div class="lux-card space-y-3">
                  <div>
                    <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Optional Measurements</h3>
                    <p class="text-[11px] text-brand-muted">No tape measure or InBody? Skip for now.</p>
                  </div>
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="field-label">Waist (cm)</label>
                      <input v-model.number="form.personal.waist_cm" type="number" step="0.1" placeholder="Optional" class="field-input font-mono" />
                    </div>
                    <div>
                      <label class="field-label">Hip (cm)</label>
                      <input v-model.number="form.personal.hip_cm" type="number" step="0.1" placeholder="Optional" class="field-input font-mono" />
                    </div>
                  </div>
                  <div>
                    <label class="field-label">Have an InBody report?</label>
                    <div class="grid grid-cols-2 gap-2">
                      <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.personal.has_inbody = o" :class="form.personal.has_inbody === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
                    </div>
                  </div>
                  <div v-if="form.personal.has_inbody === 'Yes'" class="grid grid-cols-3 gap-2">
                    <div><label class="field-label">Body Fat %</label><input v-model.number="form.personal.body_fat_pct" type="number" step="0.1" class="field-input font-mono" /></div>
                    <div><label class="field-label">Muscle kg</label><input v-model.number="form.personal.skeletal_muscle_kg" type="number" step="0.1" class="field-input font-mono" /></div>
                    <div><label class="field-label">Visceral</label><input v-model.number="form.personal.visceral_fat_level" type="number" class="field-input font-mono" /></div>
                  </div>
                </div>
              </div>

              <!-- STEP 2: DAILY LIFESTYLE -->
              <div v-else-if="currentStep === 2" class="space-y-4">
                <div class="space-y-2.5">
                  <label class="field-label">Choose Your Daily Activity Level *</label>
                  <button
                    v-for="act in activityLevels"
                    :key="act.label"
                    type="button"
                    @click="form.lifestyle.activity_level = act.label"
                    class="w-full text-left p-4 rounded-2xl border-2 transition-all active:scale-98 flex items-center justify-between gap-3 shadow-sm"
                    :class="form.lifestyle.activity_level === act.label
                      ? 'bg-brand-earth text-white border-brand-earth'
                      : 'bg-brand-cream text-brand-charcoal border-brand-charcoal/10'"
                  >
                    <div class="flex items-center gap-3">
                      <div
                        class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        :class="form.lifestyle.activity_level === act.label ? 'bg-white/15 text-brand-sand' : 'bg-brand-dark text-brand-accent'"
                      >
                        <Icon :name="act.icon" class="w-5 h-5" />
                      </div>
                      <div>
                        <p class="font-bold text-sm">{{ act.label }}</p>
                        <p class="text-[11px]" :class="form.lifestyle.activity_level === act.label ? 'text-white/75' : 'text-brand-muted'">{{ act.desc }}</p>
                      </div>
                    </div>
                    <Icon
                      v-if="form.lifestyle.activity_level === act.label"
                      name="ph:check-circle-fill"
                      class="w-5 h-5 text-brand-sand shrink-0"
                    />
                  </button>
                </div>

                <div class="lux-card space-y-4">
                  <div class="grid grid-cols-2 gap-3">
                    <div><label class="field-label">Wake Time</label><input v-model="form.lifestyle.wake_time" type="time" class="field-input" /></div>
                    <div><label class="field-label">Bed Time</label><input v-model="form.lifestyle.bed_time" type="time" class="field-input" /></div>
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="field-label">Sitting / Day</label>
                      <select v-model="form.lifestyle.sitting_hours" class="field-input">
                        <option>Less than 4 hours</option>
                        <option>4–6 hours</option>
                        <option>6–8 hours</option>
                        <option>8–10 hours</option>
                        <option>10+ hours</option>
                      </select>
                    </div>
                    <div>
                      <label class="field-label">Daily Steps</label>
                      <select v-model="form.lifestyle.daily_steps" class="field-input">
                        <option>Under 3,000 steps</option>
                        <option>3,000 – 5,000 steps</option>
                        <option>5,000 – 8,000 steps</option>
                        <option>8,000 – 10,000 steps</option>
                        <option>10,000+ steps</option>
                      </select>
                    </div>
                  </div>

                  <!-- Segmented 1-10 Athletic Gauge: Stress -->
                  <div class="space-y-1.5">
                    <div class="flex justify-between items-center">
                      <label class="field-label mb-0">Daily Stress Level</label>
                      <span class="font-mono font-bold text-xs text-brand-accent">{{ form.lifestyle.stress_level }} / 10</span>
                    </div>
                    <div class="grid grid-cols-10 gap-1">
                      <button
                        v-for="n in 10"
                        :key="n"
                        type="button"
                        @click="form.lifestyle.stress_level = n"
                        class="h-9 rounded-lg text-[11px] font-bold transition-all active:scale-90"
                        :class="n <= form.lifestyle.stress_level ? 'bg-brand-earth text-white' : 'bg-brand-dark text-brand-charcoal/50 border border-brand-charcoal/10'"
                      >
                        {{ n }}
                      </button>
                    </div>
                  </div>

                  <!-- Segmented 1-10 Athletic Gauge: Energy -->
                  <div class="space-y-1.5">
                    <div class="flex justify-between items-center">
                      <label class="field-label mb-0">Current Energy Level</label>
                      <span class="font-mono font-bold text-xs text-brand-accent">{{ form.lifestyle.energy_level }} / 10</span>
                    </div>
                    <div class="grid grid-cols-10 gap-1">
                      <button
                        v-for="n in 10"
                        :key="n"
                        type="button"
                        @click="form.lifestyle.energy_level = n"
                        class="h-9 rounded-lg text-[11px] font-bold transition-all active:scale-90"
                        :class="n <= form.lifestyle.energy_level ? 'bg-brand-accent text-white' : 'bg-brand-dark text-brand-charcoal/50 border border-brand-charcoal/10'"
                      >
                        {{ n }}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label class="field-label">Biggest Lifestyle Challenges</label>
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
              </div>

              <!-- STEP 3: NUTRITION -->
              <div v-else-if="currentStep === 3" class="space-y-4">
                <div class="lux-card space-y-3.5">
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
                      <label class="field-label">Water / Day</label>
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
                      <label class="field-label">Eat Out Frequency</label>
                      <select v-model="form.nutrition.eat_out_frequency" class="field-input">
                        <option>Rarely</option>
                        <option>1–2 times / week</option>
                        <option>3–5 times / week</option>
                        <option>Almost daily</option>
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

                  <div>
                    <label class="field-label">Dietary Pattern</label>
                    <div class="flex flex-wrap gap-2">
                      <button v-for="d in dietaryPatterns" :key="d" type="button" @click="toggleArrayItem(form.nutrition.dietary_patterns, d)" :class="form.nutrition.dietary_patterns.includes(d) ? 'chip-active' : 'chip-idle'">{{ d }}</button>
                    </div>
                  </div>

                  <div>
                    <label class="field-label">Food Allergies / Intolerances</label>
                    <input v-model="form.nutrition.food_allergies" type="text" placeholder="e.g. Seafood, lactose, nuts (or None)" class="field-input" />
                  </div>

                  <div>
                    <label class="field-label">Biggest Nutrition Challenges</label>
                    <div class="flex flex-wrap gap-2">
                      <button v-for="c in nutritionChallenges" :key="c" type="button" @click="toggleArrayItem(form.nutrition.challenges, c)" :class="form.nutrition.challenges.includes(c) ? 'chip-active' : 'chip-idle'">{{ c }}</button>
                    </div>
                  </div>
                </div>

                <div class="lux-card space-y-2.5">
                  <div>
                    <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Typical Daily Food Record</h3>
                    <p class="text-[11px] text-brand-muted">Quick snapshot of what you usually eat.</p>
                  </div>
                  <input v-model="form.nutrition.food_record_breakfast" type="text" placeholder="Breakfast (e.g. Kopi O + 2 eggs)" class="field-input" />
                  <input v-model="form.nutrition.food_record_lunch" type="text" placeholder="Lunch (e.g. Economy rice / chicken rice)" class="field-input" />
                  <input v-model="form.nutrition.food_record_dinner" type="text" placeholder="Dinner (e.g. Home-cooked / noodles)" class="field-input" />
                  <input v-model="form.nutrition.food_record_snacks" type="text" placeholder="Snacks & Drinks" class="field-input" />
                </div>
              </div>

              <!-- STEP 4: EXERCISE & FITNESS -->
              <div v-else-if="currentStep === 4" class="space-y-4">
                <div class="lux-card space-y-4">
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="field-label">Realistic Days / Week</label>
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

                  <div class="bg-brand-earth text-white rounded-2xl px-4 py-3 flex items-center justify-between text-xs">
                    <span class="text-white/80">Recommended Split</span>
                    <span class="font-bold text-brand-sand">{{ splitRecommendation }}</span>
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="field-label">Gym Access?</label>
                      <div class="grid grid-cols-2 gap-1.5">
                        <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.fitness.has_gym_access = o" :class="form.fitness.has_gym_access === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
                      </div>
                    </div>
                    <div>
                      <label class="field-label">Exercised Before?</label>
                      <div class="grid grid-cols-2 gap-1.5">
                        <button v-for="o in (['Yes', 'No'] as const)" :key="o" type="button" @click="form.fitness.exercised_before = o" :class="form.fitness.exercised_before === o ? 'pill-active' : 'pill-idle'">{{ o }}</button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label class="field-label">Available Equipment</label>
                    <div class="flex flex-wrap gap-2">
                      <button v-for="eq in equipmentOptions" :key="eq" type="button" @click="toggleArrayItem(form.fitness.available_equipment, eq)" :class="form.fitness.available_equipment.includes(eq) ? 'chip-active' : 'chip-idle'">{{ eq }}</button>
                    </div>
                  </div>

                  <div>
                    <label class="field-label">Exercises You Enjoy</label>
                    <div class="flex flex-wrap gap-2">
                      <button v-for="ex in exerciseTypes" :key="ex" type="button" @click="toggleArrayItem(form.fitness.enjoyed_exercises, ex)" :class="form.fitness.enjoyed_exercises.includes(ex) ? 'chip-active' : 'chip-idle'">{{ ex }}</button>
                    </div>
                  </div>

                  <div>
                    <label class="field-label">Consistency Barriers</label>
                    <div class="flex flex-wrap gap-2">
                      <button v-for="b in consistencyBarriers" :key="b" type="button" @click="toggleArrayItem(form.fitness.consistency_barriers, b)" :class="form.fitness.consistency_barriers.includes(b) ? 'chip-active' : 'chip-idle'">{{ b }}</button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- STEP 5: SLEEP & RECOVERY -->
              <div v-else-if="currentStep === 5" class="lux-card space-y-4">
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
                    <label class="field-label">Workout Recovery</label>
                    <select v-model="form.sleep_recovery.recovery_time" class="field-input">
                      <option>Same day</option>
                      <option>1–2 days</option>
                      <option>3+ days</option>
                    </select>
                  </div>
                </div>

                <!-- Segmented 1-10 Gauge: Sleep Quality -->
                <div class="space-y-1.5">
                  <div class="flex justify-between items-center">
                    <label class="field-label mb-0">Sleep Quality</label>
                    <span class="font-mono font-bold text-xs text-brand-accent">{{ form.sleep_recovery.sleep_quality }} / 10</span>
                  </div>
                  <div class="grid grid-cols-10 gap-1">
                    <button
                      v-for="n in 10"
                      :key="n"
                      type="button"
                      @click="form.sleep_recovery.sleep_quality = n"
                      class="h-9 rounded-lg text-[11px] font-bold transition-all active:scale-90"
                      :class="n <= form.sleep_recovery.sleep_quality ? 'bg-brand-earth text-white' : 'bg-brand-dark text-brand-charcoal/50 border border-brand-charcoal/10'"
                    >
                      {{ n }}
                    </button>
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

              <!-- STEP 6: HEALTH & GOALS -->
              <div v-else-if="currentStep === 6" class="space-y-4">
                <div class="lux-card space-y-4">
                  <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Your Coaching Goal</h3>

                  <div>
                    <label class="field-label">Primary Goal *</label>
                    <div class="flex flex-wrap gap-2">
                      <button v-for="g in primaryGoals" :key="g" type="button" @click="form.health_and_goals.primary_goal = g" :class="form.health_and_goals.primary_goal === g ? 'chip-active' : 'chip-idle'">{{ g }}</button>
                    </div>
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="field-label">Target Weight (kg)</label>
                      <input v-model.number="form.health_and_goals.target_weight_kg" type="number" step="0.1" placeholder="e.g. 68" class="field-input font-mono" />
                    </div>
                    <div>
                      <label class="field-label">Target Body Fat %</label>
                      <input v-model.number="form.health_and_goals.desired_body_fat_pct" type="number" step="0.1" placeholder="Optional" class="field-input font-mono" />
                    </div>
                  </div>

                  <div>
                    <label class="field-label">Preferred Coaching Duration *</label>
                    <div class="grid grid-cols-3 gap-2">
                      <button
                        v-for="dur in (['3 Months', '6 Months', '12 Months'] as const)"
                        :key="dur"
                        type="button"
                        @click="form.health_and_goals.preferred_duration = dur"
                        class="py-3 rounded-2xl border-2 text-center transition-all active:scale-95"
                        :class="form.health_and_goals.preferred_duration === dur
                          ? 'bg-brand-earth text-white border-brand-earth shadow-md'
                          : 'bg-brand-dark text-brand-charcoal border-brand-charcoal/10'"
                      >
                        <p class="font-heading font-black text-sm">{{ dur }}</p>
                      </button>
                    </div>
                  </div>

                  <!-- Commitment 1-10 -->
                  <div class="space-y-1.5">
                    <div class="flex justify-between items-center">
                      <label class="field-label mb-0">Commitment Level</label>
                      <span class="font-mono font-bold text-xs text-brand-accent">{{ form.health_and_goals.commitment_level }} / 10</span>
                    </div>
                    <div class="grid grid-cols-10 gap-1">
                      <button
                        v-for="n in 10"
                        :key="n"
                        type="button"
                        @click="form.health_and_goals.commitment_level = n"
                        class="h-9 rounded-lg text-[11px] font-bold transition-all active:scale-90"
                        :class="n <= form.health_and_goals.commitment_level ? 'bg-brand-accent text-white' : 'bg-brand-dark text-brand-charcoal/50 border border-brand-charcoal/10'"
                      >
                        {{ n }}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label class="field-label">Why is this goal important to you?</label>
                    <textarea v-model="form.health_and_goals.goal_why" rows="2" placeholder="More energy, confidence, health..." class="field-input"></textarea>
                  </div>

                  <div>
                    <label class="field-label">Support You Expect</label>
                    <div class="flex flex-wrap gap-2">
                      <button v-for="s in supportOptions" :key="s" type="button" @click="toggleArrayItem(form.health_and_goals.expected_support, s)" :class="form.health_and_goals.expected_support.includes(s) ? 'chip-active' : 'chip-idle'">{{ s }}</button>
                    </div>
                  </div>
                </div>

                <!-- Health Quick Screen -->
                <div class="lux-card space-y-2.5">
                  <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Health History</h3>
                  <div
                    v-for="hq in healthQuestions"
                    :key="hq.key"
                    class="flex items-center justify-between gap-2 py-2 border-b border-brand-charcoal/5 last:border-0"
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
                </div>
              </div>

              <!-- STEP 7: PAR-Q+ & PDPA CONSENT -->
              <div v-else-if="currentStep === 7" class="space-y-4">
                <div class="lux-card space-y-3">
                  <div class="flex items-center justify-between">
                    <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Official PAR-Q+ Screening</h3>
                    <a href="https://eparmedx.com/" target="_blank" rel="noopener" class="text-[10px] font-bold text-brand-accent underline">PAR-Q+</a>
                  </div>

                  <div v-for="pq in parqQuestions" :key="pq.key" class="p-3 bg-brand-dark rounded-2xl border border-brand-charcoal/10 space-y-2">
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
                    <p class="text-xs font-bold text-amber-900">Additional Health Details Required *</p>
                    <textarea
                      v-model="screening.health_details"
                      rows="3"
                      placeholder="Briefly describe the condition, injury, or medication for Coach Yondy..."
                      class="w-full bg-white border border-amber-300 rounded-xl p-2.5 text-xs text-brand-charcoal focus:outline-none focus:border-amber-600"
                    ></textarea>
                  </div>
                </div>

                <div class="lux-card space-y-2.5">
                  <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Safety Acknowledgements *</h3>
                  <label class="check-row"><input v-model="screening.acknowledgements.info_accurate" type="checkbox" class="mt-0.5 accent-brand-accent" /><span>All information provided is accurate and complete.</span></label>
                  <label class="check-row"><input v-model="screening.acknowledgements.notify_changes" type="checkbox" class="mt-0.5 accent-brand-accent" /><span>I will inform my coach immediately of any health changes.</span></label>
                  <label class="check-row"><input v-model="screening.acknowledgements.not_medical_treatment" type="checkbox" class="mt-0.5 accent-brand-accent" /><span>I understand online coaching is not medical treatment.</span></label>
                  <label class="check-row"><input v-model="screening.acknowledgements.stop_if_symptoms" type="checkbox" class="mt-0.5 accent-brand-accent" /><span>I will stop exercising if unusual symptoms occur and seek medical care.</span></label>
                  <label class="check-row"><input v-model="screening.acknowledgements.remote_coaching_limits" type="checkbox" class="mt-0.5 accent-brand-accent" /><span>I understand remote coaching limits and form instructions.</span></label>
                  <label class="check-row"><input v-model="screening.acknowledgements.accurate_progress_reporting" type="checkbox" class="mt-0.5 accent-brand-accent" /><span>I agree to provide honest weekly check-in data.</span></label>
                </div>

                <div class="lux-card space-y-2.5">
                  <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Privacy & Photo Consents (PDPA)</h3>
                  <label class="check-row"><input v-model="screening.consents.coaching_data" type="checkbox" class="mt-0.5 accent-brand-accent" /><span><strong>[Required]</strong> Consent to use personal data for coaching.</span></label>
                  <label class="check-row"><input v-model="screening.consents.health_records" type="checkbox" class="mt-0.5 accent-brand-accent" /><span><strong>[Required]</strong> Consent to store health records (coach-only access).</span></label>
                  <label class="check-row"><input v-model="screening.consents.private_progress_photos" type="checkbox" class="mt-0.5 accent-brand-accent" /><span><strong>[Required]</strong> Consent to private coaching progress photos.</span></label>
                  <label class="check-row bg-brand-dark p-2.5 rounded-xl border border-brand-charcoal/10">
                    <input v-model="screening.consents.marketing_photos_optional" type="checkbox" class="mt-0.5 accent-brand-accent" />
                    <span><strong>[Optional]</strong> Voluntarily allow before/after photos for marketing.</span>
                  </label>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </main>

    <!-- GLASSMORPHIC FIXED BOTTOM THUMB BAR (Steps 1..7) -->
    <div
      v-if="currentStep > 0 && !submittedResult"
      class="fixed bottom-0 left-0 right-0 z-40 bg-brand-dark/90 backdrop-blur-xl border-t border-brand-charcoal/10 px-4 pt-3 pb-safe"
    >
      <div class="max-w-md mx-auto">
        <button
          v-if="currentStep < totalSteps"
          type="button"
          @click="nextStep"
          class="w-full bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-sm uppercase tracking-wider py-4 rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <span>Continue</span>
          <Icon name="ph:arrow-right-bold" class="w-4 h-4" />
        </button>

        <button
          v-else
          type="button"
          :disabled="submitting"
          @click="submitAll"
          class="w-full bg-brand-accent hover:bg-brand-earth text-white font-heading font-black text-sm uppercase tracking-wider py-4 rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Icon name="ph:check-circle-bold" class="w-5 h-5" />
          <span>{{ submitting ? 'Saving Blueprint...' : 'Complete My Blueprint' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pb-safe {
  padding-bottom: max(1rem, env(safe-area-inset-bottom, 1rem));
}
.lux-card {
  @apply bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 shadow-sm;
}
.field-label {
  @apply block text-[11px] font-bold text-brand-charcoal/80 mb-1.5;
}
.field-input {
  @apply w-full min-w-0 max-w-full bg-brand-dark border border-brand-charcoal/15 rounded-2xl px-3.5 py-3 text-xs text-brand-charcoal placeholder-brand-charcoal/40 focus:outline-none focus:border-brand-accent transition-colors appearance-none;
}
.pill-active {
  @apply py-2.5 px-3 rounded-2xl text-xs font-bold bg-brand-earth text-white border-2 border-brand-earth transition-all active:scale-95 shadow-sm;
}
.pill-idle {
  @apply py-2.5 px-3 rounded-2xl text-xs font-bold bg-brand-dark text-brand-charcoal/75 border-2 border-brand-charcoal/10 transition-all active:scale-95;
}
.chip-active {
  @apply px-3.5 py-2 rounded-full text-[11px] font-bold bg-brand-earth text-white border border-brand-earth transition-all active:scale-95 shadow-sm;
}
.chip-idle {
  @apply px-3.5 py-2 rounded-full text-[11px] font-medium bg-brand-dark text-brand-charcoal/80 border border-brand-charcoal/15 transition-all active:scale-95;
}
.check-row {
  @apply flex items-start gap-2.5 text-xs text-brand-charcoal leading-snug cursor-pointer;
}

/* Smooth Luxury Directional Slide Transitions */
.slide-forward-enter-active,
.slide-forward-leave-active,
.slide-backward-enter-active,
.slide-backward-leave-active {
  transition: all 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}
.slide-forward-enter-from {
  opacity: 0;
  transform: translateX(28px);
}
.slide-forward-leave-to {
  opacity: 0;
  transform: translateX(-28px);
}
.slide-backward-enter-from {
  opacity: 0;
  transform: translateX(-28px);
}
.slide-backward-leave-to {
  opacity: 0;
  transform: translateX(28px);
}

.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: all 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.97) translateY(10px);
}
</style>

<script setup lang="ts">
import { ref, computed } from 'vue'

definePageMeta({
  layout: false
})

useHead({
  title: 'Free 60-Second Fat-Loss Blueprint | Endure Fitness Online PT',
  meta: [
    { name: 'description', content: 'Get your free personalised daily calories, protein target, training split, and coaching roadmap in 60 seconds.' }
  ]
})

const LOCAL_LEADS_KEY = 'endure_marketing_leads_v1'

const totalSteps = 5
const step = ref(1)
const slideDirection = ref<'slide-forward' | 'slide-backward'>('slide-forward')
const analyzing = ref(false)
const errorMsg = ref('')

const form = ref({
  primary_goal: 'Fat Loss',
  gender: 'Male' as 'Male' | 'Female',
  age: 30 as number | null,
  height_cm: null as number | null,
  weight_kg: null as number | null,
  target_weight_kg: null as number | null,
  activity_level: 'Sedentary',
  training_days: '3 Days',
  biggest_challenge: 'Busy work schedule',
  preferred_duration: '3 Months' as '3 Months' | '6 Months' | '12 Months',
  full_name: '',
  email: '',
  phone: '+60 '
})

const liveBmiInfo = computed(() => {
  const h = form.value.height_cm
  const w = form.value.weight_kg
  if (!h || !w || h < 100 || w < 25) return null
  const value = Number((w / Math.pow(h / 100, 2)).toFixed(1))

  if (value < 18.5) {
    return { value: value.toFixed(1), category: 'Underweight', level: 'Low', range: '< 18.5', cardClass: 'bg-sky-500 text-white border-sky-600', badgeClass: 'bg-white/20 text-white', barIndex: 0 }
  }
  if (value < 25.0) {
    return { value: value.toFixed(1), category: 'Normal Weight', level: 'Ideal', range: '18.5 – 24.9', cardClass: 'bg-emerald-500 text-white border-emerald-600', badgeClass: 'bg-white/20 text-white', barIndex: 1 }
  }
  if (value < 30.0) {
    return { value: value.toFixed(1), category: 'Overweight', level: 'High', range: '25.0 – 29.9', cardClass: 'bg-amber-400 text-amber-950 border-amber-500', badgeClass: 'bg-amber-950/15 text-amber-950', barIndex: 2 }
  }
  if (value < 40.0) {
    return { value: value.toFixed(1), category: 'Obese', level: 'Very High', range: '30.0 – 39.9', cardClass: 'bg-orange-500 text-white border-orange-600', badgeClass: 'bg-white/20 text-white', barIndex: 3 }
  }
  return { value: value.toFixed(1), category: 'Morbidly Obese', level: 'Extremely High', range: '≥ 40.0', cardClass: 'bg-red-600 text-white border-red-700', badgeClass: 'bg-white/20 text-white', barIndex: 4 }
})

const result = ref<{
  blueprint: {
    maintenance_calories: number
    target_calories: number
    target_protein: number
    target_carbs: number
    target_fat: number
    daily_steps: number
    recommended_split: string
    estimated_pace: string
    coach_note: string
  }
  emailSent: boolean
} | null>(null)

const goals = [
  { label: 'Fat Loss', desc: 'Drop body fat sustainably while keeping muscle', icon: 'ph:flame-fill' },
  { label: 'Discipline & Consistency', desc: 'Stay accountable with weekly coach check-ins & structured habits so you never quit', icon: 'ph:target-fill' },
  { label: 'Body Recomposition', desc: 'Tone up, lose waist inches & build lean strength', icon: 'ph:sparkle-fill' },
  { label: 'Muscle & Strength', desc: 'Add lean mass with structured progressive overload', icon: 'ph:barbell-fill' },
  { label: 'Health & Energy', desc: 'Better stamina, habits, sleep & long-term fitness', icon: 'ph:heart-fill' }
]

const activities = [
  { label: 'Sedentary', desc: 'Mostly sitting / desk job' },
  { label: 'Lightly Active', desc: 'Some daily walking & light movement' },
  { label: 'Moderately Active', desc: 'Regular walking & active routine' },
  { label: 'Very Active', desc: 'Physically demanding work or lifestyle' }
]

const challenges = [
  'Busy work schedule',
  'Eating out too often',
  'Late-night snacking',
  'Difficulty staying consistent',
  'No clear workout plan'
]

const weightGapText = computed(() => {
  if (!form.value.weight_kg || !form.value.target_weight_kg) return ''
  const diff = form.value.target_weight_kg - form.value.weight_kg
  if (Math.abs(diff) < 0.2) return 'Maintenance / Recomp target'
  return diff < 0
    ? `Goal: Lose ${Math.abs(diff).toFixed(1)} kg`
    : `Goal: Gain ${diff.toFixed(1)} kg`
})

const signupLink = computed(() => {
  return `/login?mode=signup&email=${encodeURIComponent(form.value.email.trim())}&name=${encodeURIComponent(form.value.full_name.trim())}`
})

const whatsappUrl = computed(() => {
  if (!result.value) return '#'
  const bp = result.value.blueprint
  const msg = `Hi Coach Yondy! I just completed my Endure Fitness Blueprint:\n• Name: ${form.value.full_name}\n• Goal: ${form.value.primary_goal} (${form.value.preferred_duration})\n• Weight: ${form.value.weight_kg}kg${form.value.target_weight_kg ? ` → ${form.value.target_weight_kg}kg` : ''}\n• Est. Targets: ${bp.target_calories} kcal | ${bp.target_protein}g protein | ${bp.recommended_split}\nI'd love to learn more about Online PT!`
  return `https://wa.me/60123456789?text=${encodeURIComponent(msg)}`
})

const validateStep = () => {
  errorMsg.value = ''
  if (step.value === 2) {
    if (!form.value.age || form.value.age < 15 || form.value.age > 85) {
      errorMsg.value = 'Please enter a valid age.'
      return false
    }
    if (!form.value.height_cm || form.value.height_cm < 120 || form.value.height_cm > 230 || !form.value.weight_kg || form.value.weight_kg < 30 || form.value.weight_kg > 250) {
      errorMsg.value = 'Please enter a valid Height (cm) and Current Weight (kg).'
      return false
    }
  }
  if (step.value === 5) {
    if (!form.value.full_name.trim() || !form.value.email.trim()) {
      errorMsg.value = 'Please enter your Name and Email so we can generate & send your Blueprint.'
      return false
    }
  }
  return true
}

const next = () => {
  if (!validateStep()) return
  if (step.value < totalSteps) {
    slideDirection.value = 'slide-forward'
    step.value++
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const back = () => {
  errorMsg.value = ''
  if (step.value > 1) {
    slideDirection.value = 'slide-backward'
    step.value--
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const generateBlueprint = async () => {
  if (!validateStep()) return
  analyzing.value = true
  errorMsg.value = ''

  try {
    const [res] = await Promise.all([
      $fetch<any>('/api/leads/assessment', {
        method: 'POST',
        body: {
          ...form.value,
          age: Number(form.value.age),
          height_cm: Number(form.value.height_cm),
          weight_kg: Number(form.value.weight_kg),
          target_weight_kg: form.value.target_weight_kg ? Number(form.value.target_weight_kg) : null
        }
      }),
      new Promise(resolve => setTimeout(resolve, 1300))
    ])

    result.value = {
      blueprint: res.blueprint,
      emailSent: Boolean(res.emailSent)
    }

    // Save locally as backup so Coach Portal can also preview leads offline
    if (typeof window !== 'undefined') {
      try {
        const existing = JSON.parse(localStorage.getItem(LOCAL_LEADS_KEY) || '[]')
        existing.unshift({
          id: `lead-${Date.now()}`,
          ...form.value,
          blueprint: res.blueprint,
          lead_status: 'new',
          created_at: new Date().toISOString()
        })
        localStorage.setItem(LOCAL_LEADS_KEY, JSON.stringify(existing))
      } catch {
        // ignore
      }
    }
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Something went wrong calculating your blueprint. Please try again.'
  } finally {
    analyzing.value = false
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
</script>

<template>
  <div class="min-h-screen bg-brand-dark text-brand-charcoal flex flex-col">
    <!-- Top Progress Header -->
    <header v-if="!analyzing && !result" class="sticky top-0 z-40 bg-brand-dark/90 backdrop-blur-xl border-b border-brand-charcoal/10 px-4 py-3">
      <div class="max-w-md mx-auto space-y-2.5">
        <div class="flex items-center justify-between">
          <button
            v-if="step > 1"
            type="button"
            @click="back"
            class="w-9 h-9 rounded-full bg-brand-cream border border-brand-charcoal/10 flex items-center justify-center active:scale-90 transition-all"
          >
            <Icon name="ph:caret-left-bold" class="w-4 h-4" />
          </button>
          <NuxtLink
            v-else
            to="/"
            class="w-9 h-9 rounded-full bg-brand-cream border border-brand-charcoal/10 flex items-center justify-center"
          >
            <Icon name="ph:x-bold" class="w-4 h-4" />
          </NuxtLink>

          <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">
            Free 60-Sec Blueprint · {{ step }}/{{ totalSteps }}
          </span>

          <NuxtLink to="/login" class="text-[11px] font-bold text-brand-charcoal/70 hover:text-brand-accent">
            Sign In
          </NuxtLink>
        </div>

        <div class="grid grid-cols-5 gap-1.5">
          <div v-for="n in totalSteps" :key="n" class="h-1.5 rounded-full bg-brand-charcoal/10 overflow-hidden">
            <div class="h-full rounded-full transition-all duration-500" :class="n <= step ? 'bg-brand-earth w-full' : 'w-0'"></div>
          </div>
        </div>
      </div>
    </header>

    <main class="flex-1 w-full max-w-md mx-auto px-4 pt-6 pb-32 overflow-x-hidden">
      <!-- ANALYZING ANIMATION -->
      <div v-if="analyzing" class="min-h-[75vh] flex flex-col items-center justify-center text-center space-y-5">
        <div class="relative w-20 h-20 flex items-center justify-center">
          <div class="absolute inset-0 rounded-3xl bg-brand-accent/20 animate-ping"></div>
          <img src="/images/ef-logo-dark.svg" alt="EndurePT" class="w-16 h-16 rounded-2xl relative z-10 shadow-lg" />
        </div>
        <div class="space-y-1.5">
          <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">Analysing Your Profile</span>
          <h2 class="font-heading font-black text-3xl uppercase text-brand-charcoal">Building Your Blueprint...</h2>
          <p class="text-xs text-brand-muted max-w-xs mx-auto">
            Calculating BMR, sustainable calorie target, daily protein floor & ideal training split.
          </p>
        </div>
      </div>

      <!-- INSTANT PERSONALISED BLUEPRINT RESULT -->
      <div v-else-if="result" class="space-y-5 animate-fade-in-up">
        <div class="bg-brand-earth text-white rounded-[2rem] p-6 space-y-4 shadow-xl relative overflow-hidden">
          <div class="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-brand-accent/40 blur-2xl"></div>
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase tracking-widest text-brand-sand">Endure Fitness Blueprint</span>
            <span class="text-[10px] font-bold bg-white/15 px-2.5 py-0.5 rounded-full">{{ form.preferred_duration }}</span>
          </div>
          <div>
            <h1 class="font-heading font-black text-3xl uppercase leading-none">
              {{ form.full_name.split(' ')[0] }}'s {{ form.primary_goal }} Plan
            </h1>
            <p class="text-xs text-white/75 mt-1">{{ result.blueprint.estimated_pace }}</p>
          </div>

          <div class="bg-white/10 border border-white/15 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span class="text-[10px] uppercase font-bold text-brand-sand/85 block">Estimated Daily Calories</span>
              <span class="font-heading font-black text-4xl text-white">{{ result.blueprint.target_calories }}</span>
              <span class="text-xs text-white/75 ml-1">kcal / day</span>
            </div>
            <div class="text-right font-mono text-xs space-y-0.5">
              <p><strong class="text-brand-sand">{{ result.blueprint.target_protein }}g</strong> Protein</p>
              <p><strong>{{ result.blueprint.target_carbs }}g</strong> Carbs</p>
              <p><strong>{{ result.blueprint.target_fat }}g</strong> Fat</p>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3 text-xs">
          <div class="bg-brand-cream border border-brand-charcoal/10 rounded-2xl p-4 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-brand-muted block">Daily Steps Target</span>
            <span class="font-mono font-bold text-lg text-brand-charcoal">{{ result.blueprint.daily_steps.toLocaleString() }}</span>
          </div>
          <div class="bg-brand-cream border border-brand-charcoal/10 rounded-2xl p-4 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-brand-muted block">Recommended Split</span>
            <span class="font-bold text-xs text-brand-accent block mt-1">{{ result.blueprint.recommended_split }}</span>
          </div>
        </div>

        <!-- Coach Yondy Personalised Insight -->
        <div class="bg-brand-sand/70 border border-brand-accent/30 rounded-3xl p-5 space-y-2 text-xs">
          <div class="flex items-center gap-2.5">
            <img src="/images/coach-yondy.jpeg" alt="Coach Yondy" class="w-10 h-10 rounded-full object-cover object-top border border-brand-accent" />
            <div>
              <p class="font-heading font-black text-sm uppercase text-brand-charcoal">Coach Yondy's Strategy Note</p>
              <p class="text-[10px] text-brand-accent font-bold">Tailored to: {{ form.biggest_challenge }}</p>
            </div>
          </div>
          <p class="text-brand-charcoal leading-relaxed pt-1">
            {{ result.blueprint.coach_note }}
          </p>
        </div>

        <div v-if="result.emailSent" class="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl text-xs text-center font-medium">
          We also emailed a copy of your Blueprint to <strong>{{ form.email }}</strong>!
        </div>

        <!-- Conversion CTAs -->
        <div class="space-y-2.5 pt-1">
          <NuxtLink
            :to="signupLink"
            class="block w-full text-center bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-sm uppercase tracking-wider py-4 rounded-2xl shadow-lg transition-all active:scale-95"
          >
            Create Account & Start Coaching →
          </NuxtLink>

          <a
            :href="whatsappUrl"
            target="_blank"
            rel="noopener"
            class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3.5 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <Icon name="ph:whatsapp-logo-fill" class="w-4 h-4" />
            <span>WhatsApp Coach Yondy My Blueprint</span>
          </a>
        </div>

        <p class="text-[10px] text-center text-brand-muted leading-relaxed">
          *Starting estimate based on Mifflin-St Jeor equations. Coach Yondy refines your calories, macros, and workouts after your full health screening & consultation.
        </p>
      </div>

      <!-- MULTI-STEP QUIZ -->
      <div v-else class="space-y-4">
        <div v-if="errorMsg" class="p-3.5 bg-red-50 border border-red-300 text-red-800 rounded-2xl text-xs font-medium">
          {{ errorMsg }}
        </div>

        <Transition :name="slideDirection" mode="out-in">
          <div :key="step" class="space-y-5">
            <!-- STEP 1: GOAL -->
            <div v-if="step === 1" class="space-y-4">
              <div>
                <h1 class="font-heading font-black text-3xl uppercase text-brand-charcoal leading-none">
                  What Is Your Main Goal?
                </h1>
                <p class="text-xs text-brand-muted mt-1">We'll calculate your exact calories & coaching roadmap.</p>
              </div>

              <div class="space-y-2.5">
                <button
                  v-for="g in goals"
                  :key="g.label"
                  type="button"
                  @click="form.primary_goal = g.label; next()"
                  class="w-full text-left p-4 rounded-2xl border-2 transition-all active:scale-98 flex items-center justify-between gap-3 shadow-sm"
                  :class="form.primary_goal === g.label ? 'bg-brand-earth text-white border-brand-earth' : 'bg-brand-cream text-brand-charcoal border-brand-charcoal/10'"
                >
                  <div class="flex items-center gap-3">
                    <div class="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" :class="form.primary_goal === g.label ? 'bg-white/15 text-brand-sand' : 'bg-brand-dark text-brand-accent'">
                      <Icon :name="g.icon" class="w-6 h-6" />
                    </div>
                    <div>
                      <p class="font-bold text-sm">{{ g.label }}</p>
                      <p class="text-[11px]" :class="form.primary_goal === g.label ? 'text-white/75' : 'text-brand-muted'">{{ g.desc }}</p>
                    </div>
                  </div>
                  <Icon name="ph:caret-right-bold" class="w-4 h-4 opacity-60 shrink-0" />
                </button>
              </div>
            </div>

            <!-- STEP 2: BODY STATS -->
            <div v-else-if="step === 2" class="space-y-4">
              <div>
                <h1 class="font-heading font-black text-3xl uppercase text-brand-charcoal leading-none">
                  Your Body Snapshot
                </h1>
                <p class="text-xs text-brand-muted mt-1">Used to calculate your daily calorie & protein targets.</p>
              </div>

              <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 shadow-sm space-y-4">
                <div>
                  <label class="field-label">Gender</label>
                  <div class="grid grid-cols-2 gap-2.5">
                    <button v-for="g in (['Male', 'Female'] as const)" :key="g" type="button" @click="form.gender = g" :class="form.gender === g ? 'pill-active' : 'pill-idle'">{{ g }}</button>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="field-label">Age *</label>
                    <input v-model.number="form.age" type="number" min="15" max="85" placeholder="30" class="field-input font-mono text-sm" />
                  </div>
                  <div>
                    <label class="field-label">Height (cm) *</label>
                    <input v-model.number="form.height_cm" type="number" step="0.1" placeholder="170" class="field-input font-mono text-sm" />
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="field-label">Current Weight (kg) *</label>
                    <input v-model.number="form.weight_kg" type="number" step="0.1" placeholder="78.0" class="field-input font-mono text-sm" />
                  </div>
                  <div>
                    <label class="field-label">Target Weight (kg)</label>
                    <input v-model.number="form.target_weight_kg" type="number" step="0.1" placeholder="68.0" class="field-input font-mono text-sm" />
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
                      <span class="text-[10px] font-bold uppercase tracking-wider opacity-85 block">Your BMI Level</span>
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
                  <div class="grid grid-cols-5 gap-1 pt-0.5">
                    <div class="h-1.5 rounded-full bg-sky-300" :class="liveBmiInfo.barIndex === 0 ? 'ring-2 ring-white opacity-100' : 'opacity-40'"></div>
                    <div class="h-1.5 rounded-full bg-emerald-300" :class="liveBmiInfo.barIndex === 1 ? 'ring-2 ring-white opacity-100' : 'opacity-40'"></div>
                    <div class="h-1.5 rounded-full bg-yellow-300" :class="liveBmiInfo.barIndex === 2 ? 'ring-2 ring-amber-950 opacity-100' : 'opacity-40'"></div>
                    <div class="h-1.5 rounded-full bg-orange-300" :class="liveBmiInfo.barIndex === 3 ? 'ring-2 ring-white opacity-100' : 'opacity-40'"></div>
                    <div class="h-1.5 rounded-full bg-red-300" :class="liveBmiInfo.barIndex === 4 ? 'ring-2 ring-white opacity-100' : 'opacity-40'"></div>
                  </div>
                </div>

                <div v-if="weightGapText" class="bg-brand-earth text-white rounded-2xl px-4 py-3 text-xs font-bold text-center text-brand-sand">
                  {{ weightGapText }}
                </div>
              </div>
            </div>

            <!-- STEP 3: ACTIVITY & TRAINING DAYS -->
            <div v-else-if="step === 3" class="space-y-4">
              <div>
                <h1 class="font-heading font-black text-3xl uppercase text-brand-charcoal leading-none">
                  Activity & Schedule
                </h1>
                <p class="text-xs text-brand-muted mt-1">Be realistic — consistency beats perfection.</p>
              </div>

              <div class="space-y-2">
                <label class="field-label">Daily Activity Level</label>
                <button
                  v-for="a in activities"
                  :key="a.label"
                  type="button"
                  @click="form.activity_level = a.label"
                  class="w-full text-left p-3.5 rounded-2xl border-2 transition-all"
                  :class="form.activity_level === a.label ? 'bg-brand-earth text-white border-brand-earth' : 'bg-brand-cream text-brand-charcoal border-brand-charcoal/10'"
                >
                  <p class="font-bold text-xs">{{ a.label }}</p>
                  <p class="text-[11px]" :class="form.activity_level === a.label ? 'text-white/75' : 'text-brand-muted'">{{ a.desc }}</p>
                </button>
              </div>

              <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-4 space-y-2">
                <label class="field-label">Realistic Workouts / Week</label>
                <div class="grid grid-cols-4 gap-2">
                  <button
                    v-for="d in ['2 Days', '3 Days', '4 Days', '5+ Days']"
                    :key="d"
                    type="button"
                    @click="form.training_days = d"
                    :class="form.training_days === d ? 'pill-active' : 'pill-idle'"
                  >
                    {{ d }}
                  </button>
                </div>
              </div>
            </div>

            <!-- STEP 4: CHALLENGE & TIMELINE -->
            <div v-else-if="step === 4" class="space-y-4">
              <div>
                <h1 class="font-heading font-black text-3xl uppercase text-brand-charcoal leading-none">
                  Your Biggest Roadblock
                </h1>
                <p class="text-xs text-brand-muted mt-1">So Coach Yondy can tailor your strategy around real life.</p>
              </div>

              <div class="space-y-2">
                <button
                  v-for="c in challenges"
                  :key="c"
                  type="button"
                  @click="form.biggest_challenge = c"
                  class="w-full text-left px-4 py-3.5 rounded-2xl border-2 text-xs font-bold transition-all flex items-center justify-between"
                  :class="form.biggest_challenge === c ? 'bg-brand-earth text-white border-brand-earth' : 'bg-brand-cream text-brand-charcoal border-brand-charcoal/10'"
                >
                  <span>{{ c }}</span>
                  <Icon v-if="form.biggest_challenge === c" name="ph:check-circle-fill" class="w-4 h-4 text-brand-sand" />
                </button>
              </div>

              <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-4 space-y-2">
                <label class="field-label">Preferred Coaching Horizon</label>
                <div class="grid grid-cols-3 gap-2">
                  <button
                    v-for="dur in (['3 Months', '6 Months', '12 Months'] as const)"
                    :key="dur"
                    type="button"
                    @click="form.preferred_duration = dur"
                    :class="form.preferred_duration === dur ? 'pill-active' : 'pill-idle'"
                  >
                    {{ dur }}
                  </button>
                </div>
              </div>
            </div>

            <!-- STEP 5: LEAD CAPTURE -->
            <div v-else-if="step === 5" class="space-y-4">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">Almost Done</span>
                <h1 class="font-heading font-black text-3xl uppercase text-brand-charcoal leading-none mt-0.5">
                  Unlock Your Free Blueprint
                </h1>
                <p class="text-xs text-brand-muted mt-1">
                  Enter your details to view your personalised calorie, protein & workout analysis immediately — plus get a copy sent to your inbox.
                </p>
              </div>

              <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 shadow-sm space-y-3.5">
                <div>
                  <label class="field-label">Your Name *</label>
                  <input v-model="form.full_name" type="text" placeholder="e.g. Alex Tan" class="field-input" />
                </div>
                <div>
                  <label class="field-label">Email Address *</label>
                  <input v-model="form.email" type="email" placeholder="you@email.com" class="field-input" />
                </div>
                <div>
                  <label class="field-label">WhatsApp Number (Optional — for free coach Q&A)</label>
                  <input v-model="form.phone" type="tel" placeholder="+60 12-345 6789" class="field-input" />
                </div>
                <p class="text-[10px] text-brand-muted flex items-center gap-1.5 pt-1">
                  <Icon name="ph:lock-key-fill" class="w-3.5 h-3.5 text-brand-accent shrink-0" />
                  100% private under Malaysia PDPA. Zero spam.
                </p>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </main>

    <!-- Fixed Bottom CTA Bar -->
    <div v-if="!analyzing && !result" class="fixed bottom-0 left-0 right-0 z-40 bg-brand-dark/90 backdrop-blur-xl border-t border-brand-charcoal/10 px-4 pt-3 pb-safe">
      <div class="max-w-md mx-auto">
        <button
          v-if="step < totalSteps"
          type="button"
          @click="next"
          class="w-full bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-sm uppercase tracking-wider py-4 rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <span>Continue</span>
          <Icon name="ph:arrow-right-bold" class="w-4 h-4" />
        </button>

        <button
          v-else
          type="button"
          @click="generateBlueprint"
          class="w-full bg-brand-accent hover:bg-brand-earth text-white font-heading font-black text-sm uppercase tracking-wider py-4 rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <Icon name="ph:sparkle-fill" class="w-4 h-4" />
          <span>Reveal My Personalised Blueprint</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pb-safe {
  padding-bottom: max(1rem, env(safe-area-inset-bottom, 1rem));
}
.field-label {
  @apply block text-[11px] font-bold text-brand-charcoal/80 mb-1.5;
}
.field-input {
  @apply w-full bg-brand-dark border border-brand-charcoal/15 rounded-2xl px-3.5 py-3 text-xs text-brand-charcoal placeholder-brand-charcoal/40 focus:outline-none focus:border-brand-accent;
}
.pill-active {
  @apply py-2.5 px-2 rounded-2xl text-xs font-bold bg-brand-earth text-white border-2 border-brand-earth transition-all active:scale-95;
}
.pill-idle {
  @apply py-2.5 px-2 rounded-2xl text-xs font-bold bg-brand-dark text-brand-charcoal/75 border-2 border-brand-charcoal/10 transition-all active:scale-95;
}
.slide-forward-enter-active,
.slide-forward-leave-active,
.slide-backward-enter-active,
.slide-backward-leave-active {
  transition: all 0.32s cubic-bezier(0.22, 1, 0.36, 1);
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
</style>

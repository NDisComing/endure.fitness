<script setup lang="ts">
import { ref, computed } from 'vue'
import { useEndureStore } from '~/composables/useEndureStore'

definePageMeta({
  layout: 'client',
  middleware: ['auth']
})

useHead({
  title: 'Progress & Monthly Reports | Endure Fitness PWA',
  meta: [
    { name: 'description', content: 'Monthly body measurements, progress photos, weigh-in trends, and coach progress reports.' }
  ]
})

const store = useEndureStore()

const activeTab = ref<'report' | 'monthly' | 'trend'>('report')

// Quick weigh-in tab state
const weightInput = ref<number | ''>('')
const bodyFatInput = ref<number | ''>('')
const notesInput = ref('')
const quickSuccessMsg = ref('')

const handleAddMetric = () => {
  if (!weightInput.value) return
  store.addMetricEntry(
    Number(weightInput.value),
    bodyFatInput.value ? Number(bodyFatInput.value) : undefined,
    notesInput.value
  )
  weightInput.value = ''
  bodyFatInput.value = ''
  notesInput.value = ''
  quickSuccessMsg.value = 'Weigh-in logged successfully!'
  setTimeout(() => (quickSuccessMsg.value = ''), 3500)
}

const totalWeightDelta = computed(() => {
  const list = store.metricsHistory.value
  if (list.length < 2) return '0.0 kg'
  const diff = list[list.length - 1].weight_kg - list[0].weight_kg
  return `${diff > 0 ? '+' : ''}${diff.toFixed(1)} kg`
})

// Stage 4: Form 04 Monthly Assessment state
const monthlyError = ref('')
const monthlySuccess = ref(false)
const monthlyForm = ref({
  checkpoint_label: 'Week 4 Review',
  weight_kg: null as number | null,
  body_fat_pct: null as number | null,
  skeletal_muscle_kg: null as number | null,
  waist_cm: null as number | null,
  hip_cm: null as number | null,
  chest_cm: null as number | null,
  thigh_cm: null as number | null,
  arm_cm: null as number | null,
  photo_front_url: '',
  photo_side_url: '',
  photo_back_url: '',
  feel_stronger: 'Yes' as 'Yes' | 'Somewhat' | 'No',
  stamina_improved: 'Yes' as 'Yes' | 'Somewhat' | 'No',
  nutrition_more_consistent: 'Yes' as 'Yes' | 'Somewhat' | 'No',
  sleep_improved: 'Somewhat' as 'Yes' | 'Somewhat' | 'No',
  more_energetic: 'Yes' as 'Yes' | 'Somewhat' | 'No',
  program_manageable: 'Yes' as 'Yes' | 'Somewhat' | 'No',
  biggest_achievement: '',
  improve_next_month: ''
})

const checkpointOptions = [
  'Baseline (Week 1)',
  'Week 4 Review',
  'Week 8 Review',
  'Week 12 Review',
  'Week 16 Review',
  'Week 20 Review',
  'Week 24 Review',
  'Week 36 Review',
  'Week 52 Annual Review'
]

const lifestyleChecks: { key: 'feel_stronger' | 'stamina_improved' | 'nutrition_more_consistent' | 'sleep_improved' | 'more_energetic' | 'program_manageable'; label: string }[] = [
  { key: 'feel_stronger', label: 'Do you feel stronger compared to Week 1?' },
  { key: 'stamina_improved', label: 'Has your stamina improved?' },
  { key: 'nutrition_more_consistent', label: 'Are you more consistent with your nutrition?' },
  { key: 'sleep_improved', label: 'Has your sleep quality improved?' },
  { key: 'more_energetic', label: 'Do you feel more energetic throughout the day?' },
  { key: 'program_manageable', label: 'Are you finding the workout program manageable?' }
]

const handlePhotoUpload = (e: Event, field: 'photo_front_url' | 'photo_side_url' | 'photo_back_url') => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      monthlyForm.value[field] = reader.result
    }
  }
  reader.readAsDataURL(file)
}

const submitMonthlyForm = () => {
  monthlyError.value = ''
  if (!monthlyForm.value.weight_kg || monthlyForm.value.weight_kg < 25 || monthlyForm.value.weight_kg > 300) {
    monthlyError.value = 'Please enter a valid Weight (kg).'
    return
  }

  store.submitMonthlyAssessment({
    checkpoint_label: monthlyForm.value.checkpoint_label,
    weight_kg: monthlyForm.value.weight_kg,
    body_fat_pct: monthlyForm.value.body_fat_pct,
    skeletal_muscle_kg: monthlyForm.value.skeletal_muscle_kg,
    waist_cm: monthlyForm.value.waist_cm,
    hip_cm: monthlyForm.value.hip_cm,
    chest_cm: monthlyForm.value.chest_cm,
    thigh_cm: monthlyForm.value.thigh_cm,
    arm_cm: monthlyForm.value.arm_cm,
    photo_front_url: monthlyForm.value.photo_front_url || undefined,
    photo_side_url: monthlyForm.value.photo_side_url || undefined,
    photo_back_url: monthlyForm.value.photo_back_url || undefined,
    feel_stronger: monthlyForm.value.feel_stronger,
    stamina_improved: monthlyForm.value.stamina_improved,
    nutrition_more_consistent: monthlyForm.value.nutrition_more_consistent,
    sleep_improved: monthlyForm.value.sleep_improved,
    more_energetic: monthlyForm.value.more_energetic,
    program_manageable: monthlyForm.value.program_manageable,
    biggest_achievement: monthlyForm.value.biggest_achievement,
    improve_next_month: monthlyForm.value.improve_next_month
  })

  monthlySuccess.value = true
  activeTab.value = 'report'
  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
}

const printReport = () => {
  if (typeof window !== 'undefined') window.print()
}
</script>

<template>
  <div class="space-y-5 pb-6">
    <!-- Header & Tabs -->
    <div class="space-y-3 print:hidden">
      <div>
        <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">Stage 4 · Progress Tracking</span>
        <h2 class="font-heading font-black text-2xl uppercase tracking-tight text-brand-charcoal">
          Progress & Monthly Reports
        </h2>
        <p class="text-xs text-brand-muted mt-0.5">
          Measure progress beyond the scale — body measurements, photos & coach reports.
        </p>
      </div>

      <div class="grid grid-cols-3 gap-1.5 bg-brand-gray p-1 rounded-2xl border border-brand-charcoal/10">
        <button
          @click="activeTab = 'report'"
          class="py-2 rounded-xl text-[11px] font-bold transition-all"
          :class="activeTab === 'report' ? 'bg-brand-earth text-white shadow-sm' : 'text-brand-charcoal/70'"
        >
          Monthly Report
        </button>
        <button
          @click="activeTab = 'monthly'"
          class="py-2 rounded-xl text-[11px] font-bold transition-all"
          :class="activeTab === 'monthly' ? 'bg-brand-earth text-white shadow-sm' : 'text-brand-charcoal/70'"
        >
          Form 04 (4-Wk)
        </button>
        <button
          @click="activeTab = 'trend'"
          class="py-2 rounded-xl text-[11px] font-bold transition-all"
          :class="activeTab === 'trend' ? 'bg-brand-earth text-white shadow-sm' : 'text-brand-charcoal/70'"
        >
          Weigh-In Log
        </button>
      </div>
    </div>

    <div v-if="monthlySuccess" class="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl text-xs print:hidden">
      <strong>Monthly Assessment Submitted!</strong> Coach Yondy will review your measurements and publish your Monthly Progress Report below.
    </div>

    <!-- TAB 1: MONTHLY PROGRESS REPORT -->
    <div v-if="activeTab === 'report'" class="space-y-4">
      <div v-if="store.activeClientMonthlyAssessments.value.length === 0" class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-6 text-center space-y-2">
        <p class="text-xs text-brand-muted">No monthly assessments submitted yet.</p>
        <button @click="activeTab = 'monthly'" class="text-xs font-bold text-brand-accent hover:underline">
          Complete your 4-Week Body Assessment →
        </button>
      </div>

      <div
        v-for="rep in store.activeClientMonthlyAssessments.value"
        :key="rep.id"
        class="bg-brand-cream border border-brand-charcoal/15 rounded-3xl overflow-hidden shadow-md"
      >
        <!-- Branded Report Banner -->
        <div class="bg-brand-earth text-white p-5 space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-bold uppercase tracking-widest text-brand-sand/85">
              Endure Fitness · Client Progress Report
            </span>
            <button
              @click="printReport"
              class="text-[10px] font-bold bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded-lg inline-flex items-center gap-1 print:hidden"
            >
              <Icon name="ph:printer-bold" class="w-3.5 h-3.5" />
              Save PDF
            </button>
          </div>
          <h3 class="font-heading font-black text-xl uppercase">{{ rep.checkpoint_label }}</h3>
          <p class="text-[11px] text-white/75">
            {{ rep.client_name }} <span v-if="rep.client_code">({{ rep.client_code }})</span> · {{ new Date(rep.submitted_at).toLocaleDateString() }}
          </p>
        </div>

        <div class="p-5 space-y-4">
          <!-- Key Comparison Grid -->
          <div class="grid grid-cols-2 gap-2.5">
            <div class="bg-brand-dark p-3 rounded-2xl border border-brand-charcoal/10">
              <span class="text-[10px] uppercase font-bold text-brand-muted block">Starting Weight</span>
              <span class="font-mono font-bold text-base text-brand-charcoal">
                {{ rep.starting_weight_kg ? `${rep.starting_weight_kg} kg` : '—' }}
              </span>
            </div>
            <div class="bg-brand-dark p-3 rounded-2xl border border-brand-charcoal/10">
              <span class="text-[10px] uppercase font-bold text-brand-muted block">Current Weight</span>
              <span class="font-mono font-bold text-base text-brand-accent">{{ rep.weight_kg }} kg</span>
            </div>
            <div class="bg-brand-dark p-3 rounded-2xl border border-brand-charcoal/10">
              <span class="text-[10px] uppercase font-bold text-brand-muted block">Waist</span>
              <span class="font-mono font-bold text-sm text-brand-charcoal">
                <template v-if="rep.starting_waist_cm && rep.waist_cm">
                  {{ rep.starting_waist_cm }} → {{ rep.waist_cm }} cm
                </template>
                <template v-else>{{ rep.waist_cm ? `${rep.waist_cm} cm` : '—' }}</template>
              </span>
            </div>
            <div class="bg-brand-dark p-3 rounded-2xl border border-brand-charcoal/10">
              <span class="text-[10px] uppercase font-bold text-brand-muted block">Workouts Completed</span>
              <span class="font-mono font-bold text-sm text-brand-charcoal">
                {{ rep.workouts_completed_summary || 'Pending Coach Audit' }}
              </span>
            </div>
          </div>

          <!-- Extra Body Measurements Row -->
          <div class="grid grid-cols-4 gap-1.5 text-center text-[11px] bg-brand-dark p-2.5 rounded-2xl border border-brand-charcoal/10">
            <div><span class="text-brand-muted block text-[10px]">Hip</span><strong>{{ rep.hip_cm ? `${rep.hip_cm}cm` : '—' }}</strong></div>
            <div><span class="text-brand-muted block text-[10px]">Chest</span><strong>{{ rep.chest_cm ? `${rep.chest_cm}cm` : '—' }}</strong></div>
            <div><span class="text-brand-muted block text-[10px]">Thigh</span><strong>{{ rep.thigh_cm ? `${rep.thigh_cm}cm` : '—' }}</strong></div>
            <div><span class="text-brand-muted block text-[10px]">Arm</span><strong>{{ rep.arm_cm ? `${rep.arm_cm}cm` : '—' }}</strong></div>
          </div>

          <!-- Coach's Monthly Feedback -->
          <div v-if="rep.coach_reviewed" class="p-4 bg-brand-sand/60 border border-brand-accent/30 rounded-2xl space-y-2 text-xs">
            <h4 class="font-heading font-black text-sm uppercase text-brand-accent">Coach's Monthly Feedback</h4>
            <ul class="space-y-1 text-[11px] text-brand-charcoal">
              <li><strong>Nutrition Adherence:</strong> {{ rep.nutrition_adherence_summary }}</li>
              <li><strong>Strength / Performance:</strong> {{ rep.strength_progress_summary }}</li>
              <li><strong>Average Daily Steps:</strong> {{ rep.avg_daily_steps_summary?.toLocaleString() || '—' }}</li>
              <li><strong>Sleep & Recovery:</strong> {{ rep.sleep_feedback }}</li>
            </ul>
            <p class="text-xs text-brand-charcoal pt-2 border-t border-brand-charcoal/10 leading-relaxed">
              {{ rep.coach_monthly_feedback }}
            </p>
            <div class="bg-brand-cream p-2.5 rounded-xl border border-brand-charcoal/10 text-[11px]">
              <strong class="text-brand-accent block uppercase text-[10px]">Next Month's Focus</strong>
              {{ rep.next_month_focus }}
            </div>
          </div>

          <div v-else class="p-3 bg-amber-50 border border-amber-300 rounded-2xl text-xs text-amber-900">
            <strong>Pending Coach Review:</strong> Coach Yondy is reviewing your 4-week measurements and will publish your Monthly Progress Report shortly.
          </div>
        </div>
      </div>
      <!-- Tab 1 Footer: End-of-Program Feedback & Renewal Link -->
      <NuxtLink
        to="/client/review"
        class="block bg-brand-gray border border-brand-charcoal/10 hover:border-brand-accent rounded-3xl p-4 shadow-sm transition-all print:hidden"
      >
        <div class="flex items-center justify-between gap-3">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">Form 05 · Phase Completion</span>
            <h4 class="font-heading font-black text-sm text-brand-charcoal uppercase">End-of-Program Review & Renewal</h4>
            <p class="text-[11px] text-brand-muted">Finishing Week 12, 24, or 52? Share feedback & plan your next phase.</p>
          </div>
          <Icon name="ph:arrow-right-bold" class="w-4 h-4 text-brand-accent shrink-0" />
        </div>
      </NuxtLink>
    </div>

    <!-- TAB 2: FORM 04 — MONTHLY PROGRESS ASSESSMENT -->
    <div v-else-if="activeTab === 'monthly'" class="space-y-4">
      <div v-if="monthlyError" class="p-3 bg-red-50 border border-red-300 text-red-800 rounded-2xl text-xs font-medium">
        {{ monthlyError }}
      </div>

      <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-3.5 shadow-sm">
        <div>
          <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">A. Body Measurements</h3>
          <p class="text-[11px] text-brand-muted">
            Measure in the morning after waking and using the toilet, before eating. InBody is optional.
          </p>
        </div>

        <div>
          <label class="field-label">Checkpoint</label>
          <select v-model="monthlyForm.checkpoint_label" class="field-input">
            <option v-for="cp in checkpointOptions" :key="cp" :value="cp">{{ cp }}</option>
          </select>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="field-label">Weight (kg) *</label>
            <input v-model.number="monthlyForm.weight_kg" type="number" step="0.1" placeholder="kg" class="field-input font-mono" />
          </div>
          <div>
            <label class="field-label">Body Fat %</label>
            <input v-model.number="monthlyForm.body_fat_pct" type="number" step="0.1" placeholder="Opt." class="field-input font-mono" />
          </div>
          <div>
            <label class="field-label">Muscle (kg)</label>
            <input v-model.number="monthlyForm.skeletal_muscle_kg" type="number" step="0.1" placeholder="Opt." class="field-input font-mono" />
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <div>
            <label class="field-label">Waist (cm)</label>
            <input v-model.number="monthlyForm.waist_cm" type="number" step="0.1" placeholder="cm" class="field-input font-mono" />
          </div>
          <div>
            <label class="field-label">Hip (cm)</label>
            <input v-model.number="monthlyForm.hip_cm" type="number" step="0.1" placeholder="cm" class="field-input font-mono" />
          </div>
          <div>
            <label class="field-label">Chest (cm)</label>
            <input v-model.number="monthlyForm.chest_cm" type="number" step="0.1" placeholder="cm" class="field-input font-mono" />
          </div>
          <div>
            <label class="field-label">Thigh (cm)</label>
            <input v-model.number="monthlyForm.thigh_cm" type="number" step="0.1" placeholder="cm" class="field-input font-mono" />
          </div>
          <div>
            <label class="field-label">Arm (cm)</label>
            <input v-model.number="monthlyForm.arm_cm" type="number" step="0.1" placeholder="cm" class="field-input font-mono" />
          </div>
        </div>
      </div>

      <!-- B. Progress Photos -->
      <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-3 shadow-sm">
        <div>
          <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">B. Progress Photos (Optional)</h3>
          <p class="text-[11px] text-brand-muted">
            Same lighting, angle, distance & similar comfortable clothing. Private to your coach only.
          </p>
        </div>

        <div class="grid grid-cols-3 gap-2 text-xs">
          <label class="photo-slot">
            <span class="font-bold">Front</span>
            <input type="file" accept="image/*" class="hidden" @change="handlePhotoUpload($event, 'photo_front_url')" />
            <span class="text-[10px] text-brand-accent">{{ monthlyForm.photo_front_url ? 'Added ✓' : '+ Upload' }}</span>
          </label>
          <label class="photo-slot">
            <span class="font-bold">Side</span>
            <input type="file" accept="image/*" class="hidden" @change="handlePhotoUpload($event, 'photo_side_url')" />
            <span class="text-[10px] text-brand-accent">{{ monthlyForm.photo_side_url ? 'Added ✓' : '+ Upload' }}</span>
          </label>
          <label class="photo-slot">
            <span class="font-bold">Back</span>
            <input type="file" accept="image/*" class="hidden" @change="handlePhotoUpload($event, 'photo_back_url')" />
            <span class="text-[10px] text-brand-accent">{{ monthlyForm.photo_back_url ? 'Added ✓' : '+ Upload' }}</span>
          </label>
        </div>
      </div>

      <!-- C. Performance & Lifestyle Progress -->
      <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-3 shadow-sm">
        <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">C. Performance & Lifestyle</h3>

        <div
          v-for="q in lifestyleChecks"
          :key="q.key"
          class="space-y-1.5 pb-2 border-b border-brand-charcoal/5 last:border-0"
        >
          <p class="text-xs text-brand-charcoal">{{ q.label }}</p>
          <div class="grid grid-cols-3 gap-1.5">
            <button
              v-for="opt in (['Yes', 'Somewhat', 'No'] as const)"
              :key="opt"
              type="button"
              @click="monthlyForm[q.key] = opt"
              class="py-1.5 rounded-xl text-[11px] font-bold border transition-all"
              :class="monthlyForm[q.key] === opt ? 'bg-brand-earth text-white border-brand-earth' : 'bg-brand-dark text-brand-charcoal/75 border-brand-charcoal/15'"
            >
              {{ opt }}
            </button>
          </div>
        </div>

        <div>
          <label class="field-label">Biggest achievement this month</label>
          <textarea v-model="monthlyForm.biggest_achievement" rows="2" placeholder="e.g. Clothes fit looser, stronger lifts, steady habits..." class="field-input"></textarea>
        </div>

        <div>
          <label class="field-label">What would you like to improve next month?</label>
          <textarea v-model="monthlyForm.improve_next_month" rows="2" placeholder="e.g. More consistent weekend nutrition..." class="field-input"></textarea>
        </div>
      </div>

      <button
        type="button"
        @click="submitMonthlyForm"
        class="w-full bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-sm uppercase tracking-wider py-4 rounded-2xl shadow-md transition-all"
      >
        Submit Monthly Progress Assessment
      </button>
    </div>

    <!-- TAB 3: QUICK WEIGH-IN TREND -->
    <div v-else class="space-y-4">
      <div class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-5 space-y-4 shadow-sm">
        <h3 class="font-heading font-black text-sm uppercase text-brand-charcoal flex items-center gap-2">
          <Icon name="ph:scales-bold" class="w-4 h-4 text-brand-accent" />
          <span>Quick Weigh-In Entry</span>
        </h3>

        <div v-if="quickSuccessMsg" class="p-3 bg-emerald-500/15 border border-emerald-500 rounded-xl text-xs text-emerald-800 font-medium">
          {{ quickSuccessMsg }}
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">Scale Weight (kg) *</label>
            <input v-model.number="weightInput" type="number" step="0.1" placeholder="84.2" class="field-input font-mono" />
          </div>
          <div>
            <label class="field-label">Body Fat % (Opt.)</label>
            <input v-model.number="bodyFatInput" type="number" step="0.1" placeholder="16.5" class="field-input font-mono" />
          </div>
        </div>

        <div>
          <label class="field-label">Notes</label>
          <input v-model="notesInput" type="text" placeholder="Morning fasted weigh-in..." class="field-input" />
        </div>

        <button
          @click="handleAddMetric"
          :disabled="!weightInput"
          class="w-full bg-brand-accent text-white font-heading font-black text-xs uppercase tracking-wider py-3 rounded-xl hover:bg-brand-charcoal transition-all disabled:opacity-40"
        >
          Log Weigh-In
        </button>
      </div>

      <div class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-5 space-y-3 shadow-sm">
        <div class="flex items-center justify-between">
          <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Weigh-In Trend History</h3>
          <span class="text-xs text-brand-accent font-mono font-bold">{{ totalWeightDelta }}</span>
        </div>

        <div v-if="store.metricsHistory.value.length === 0" class="p-4 rounded-2xl border border-dashed border-brand-charcoal/15 text-center text-xs text-brand-muted">
          No weigh-ins logged yet. Enter your starting morning weight above to begin tracking your trend.
        </div>

        <div v-else class="space-y-2">
          <div
            v-for="entry in store.metricsHistory.value.slice().reverse()"
            :key="entry.id"
            class="bg-brand-dark border border-brand-charcoal/10 rounded-xl p-3 flex items-center justify-between text-xs shadow-sm"
          >
            <div>
              <p class="font-mono font-bold text-brand-charcoal text-sm">
                {{ entry.weight_kg }} kg
                <span v-if="entry.body_fat_percentage" class="text-xs font-normal text-sky-700 ml-1">({{ entry.body_fat_percentage }}% BF)</span>
              </p>
              <p v-if="entry.notes" class="text-[11px] text-brand-charcoal/70 mt-0.5">{{ entry.notes }}</p>
            </div>
            <span class="text-[10px] font-mono text-brand-charcoal/50">{{ entry.date }}</span>
          </div>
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
.photo-slot {
  @apply flex flex-col items-center justify-center gap-1 py-4 px-2 bg-brand-dark border border-dashed border-brand-charcoal/25 rounded-2xl cursor-pointer hover:border-brand-accent transition-colors text-center;
}
</style>

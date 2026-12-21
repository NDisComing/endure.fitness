<script setup lang="ts">
import { ref, computed } from 'vue'
import { useEndureStore, type WeeklyCheckin } from '~/composables/useEndureStore'

definePageMeta({
  layout: 'coach',
  middleware: ['auth']
})

useHead({
  title: 'Weekly Check-ins Review | Endure Fitness Coach Hub'
})

const store = useEndureStore()

const filterMode = ref<'all' | 'pending' | 'reviewed'>('all')
const selectedCheckin = ref<WeeklyCheckin | null>(null)
const savedNotice = ref('')

const issueTags = [
  'Low Sleep',
  'High Stress',
  'Low Daily Steps',
  'Nutrition Adherence',
  'Eating Out / Travel',
  'Pain / Discomfort',
  'Under-recovery'
]

const decisions = [
  'Keep Plan As-Is',
  'Adjust Calories',
  'Adjust Steps / Cardio',
  'Modify Training'
] as const

const reviewForm = ref({
  issues: [] as string[],
  feedback: '',
  decision: 'Keep Plan As-Is' as (typeof decisions)[number],
  adjustmentNotes: ''
})

const filteredCheckins = computed(() => {
  return store.weeklyCheckinsList.value.filter(c => {
    if (filterMode.value === 'pending') return !c.coach_reviewed
    if (filterMode.value === 'reviewed') return c.coach_reviewed
    return true
  })
})

const openReview = (checkin: WeeklyCheckin) => {
  selectedCheckin.value = checkin
  reviewForm.value = {
    issues: [...(checkin.coach_issues_identified || [])],
    feedback: checkin.coach_feedback || '',
    decision: checkin.coach_adjustment_decision || 'Keep Plan As-Is',
    adjustmentNotes: checkin.coach_adjustment_notes || ''
  }
  savedNotice.value = ''
}

const toggleIssue = (tag: string) => {
  const idx = reviewForm.value.issues.indexOf(tag)
  if (idx > -1) reviewForm.value.issues.splice(idx, 1)
  else reviewForm.value.issues.push(tag)
}

const submitReview = () => {
  if (!selectedCheckin.value || !reviewForm.value.feedback.trim()) return
  store.reviewWeeklyCheckin(selectedCheckin.value.id, {
    issues: reviewForm.value.issues,
    feedback: reviewForm.value.feedback.trim(),
    decision: reviewForm.value.decision,
    adjustmentNotes: reviewForm.value.adjustmentNotes.trim()
  })
  savedNotice.value = `Feedback sent to ${selectedCheckin.value.client_name}!`
  setTimeout(() => {
    savedNotice.value = ''
  }, 2000)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold text-brand-accent uppercase tracking-widest">Stage 3 · Weekly Coaching Loop</span>
        <h1 class="font-heading font-black text-2xl sm:text-3xl uppercase tracking-tight text-brand-charcoal">
          Weekly Check-in Reviews
        </h1>
      </div>

      <div class="flex items-center gap-2 bg-brand-gray p-1 rounded-xl border border-brand-charcoal/10">
        <button
          v-for="m in (['all', 'pending', 'reviewed'] as const)"
          :key="m"
          @click="filterMode = m"
          class="px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all"
          :class="filterMode === m ? 'bg-brand-earth text-white' : 'text-brand-charcoal/70 hover:text-brand-charcoal'"
        >
          {{ m }}
        </button>
      </div>
    </div>

    <!-- Coaching Principle Reminder -->
    <div class="bg-brand-sand/60 border border-brand-accent/30 rounded-2xl p-3.5 text-xs text-brand-charcoal flex items-start gap-2.5">
      <Icon name="ph:lightbulb-filament-fill" class="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
      <span>
        <strong>Coach 4-Step Protocol:</strong> (1) Review progress & trends → (2) Identify adherence/recovery blockers → (3) Send personalised feedback → (4) Adjust calories or training <em>only when justified</em>.
      </span>
    </div>

    <!-- Split View: Queue + Review Panel -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Left: Submissions List -->
      <div class="lg:col-span-5 space-y-3">
        <div v-if="filteredCheckins.length === 0" class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-8 text-center text-xs text-brand-muted">
          No check-ins match this filter.
        </div>

        <button
          v-for="item in filteredCheckins"
          :key="item.id"
          @click="openReview(item)"
          class="w-full text-left bg-brand-gray border rounded-2xl p-4 transition-all shadow-sm space-y-2"
          :class="selectedCheckin?.id === item.id ? 'border-brand-accent ring-2 ring-brand-accent/20' : 'border-brand-charcoal/10 hover:border-brand-accent/50'"
        >
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span v-if="item.client_code" class="font-mono text-[10px] font-bold bg-brand-earth text-white px-1.5 py-0.5 rounded">
                {{ item.client_code }}
              </span>
              <span class="font-heading font-bold text-sm text-brand-charcoal">{{ item.client_name }}</span>
            </div>
            <span
              class="text-[10px] font-bold px-2 py-0.5 rounded-full border"
              :class="item.coach_reviewed ? 'bg-emerald-500/15 text-emerald-800 border-emerald-400' : 'bg-amber-500/15 text-amber-800 border-amber-400'"
            >
              {{ item.coach_reviewed ? 'Reviewed' : 'Needs Review' }}
            </span>
          </div>

          <div class="flex items-center justify-between text-[11px] text-brand-muted">
            <span>Week {{ item.week_number }} · <strong class="text-brand-charcoal">{{ item.current_weight_kg }} kg</strong></span>
            <span>{{ item.workouts_completed }} · {{ item.avg_daily_steps.toLocaleString() }} steps</span>
          </div>

          <div v-if="item.experienced_pain === 'Yes'" class="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-1 rounded-lg inline-flex items-center gap-1">
            <Icon name="ph:warning-bold" class="w-3.5 h-3.5" />
            Pain / Discomfort Reported
          </div>
        </button>
      </div>

      <!-- Right: 4-Step Coach Review Workbench -->
      <div class="lg:col-span-7">
        <div v-if="!selectedCheckin" class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-10 text-center text-xs text-brand-muted">
          Select a client's Weekly Check-in on the left to complete your 4-step Coach Review.
        </div>

        <div v-else class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-6 shadow-md space-y-5">
          <div class="flex items-center justify-between border-b border-brand-charcoal/10 pb-3">
            <div>
              <span class="text-[10px] font-bold uppercase text-brand-accent">Week {{ selectedCheckin.week_number }} Review</span>
              <h2 class="font-heading font-black text-xl text-brand-charcoal">{{ selectedCheckin.client_name }}</h2>
            </div>
            <span class="text-xs font-mono text-brand-muted">
              {{ new Date(selectedCheckin.submitted_at).toLocaleString() }}
            </span>
          </div>

          <div v-if="savedNotice" class="p-3 bg-emerald-500/15 border border-emerald-500 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
            <Icon name="ph:check-circle-fill" class="w-4 h-4" />
            <span>{{ savedNotice }}</span>
          </div>

          <!-- Step 1: Progress Snapshot -->
          <div class="space-y-2">
            <h3 class="text-[11px] font-bold uppercase text-brand-charcoal/70">Step 1 · Weekly Metrics & Biofeedback</h3>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div class="bg-brand-dark p-2.5 rounded-xl border border-brand-charcoal/10">
                <span class="text-[10px] text-brand-muted block">Weight</span>
                <span class="font-mono font-bold text-brand-charcoal">{{ selectedCheckin.current_weight_kg }} kg</span>
              </div>
              <div class="bg-brand-dark p-2.5 rounded-xl border border-brand-charcoal/10">
                <span class="text-[10px] text-brand-muted block">Workouts</span>
                <span class="font-bold text-brand-charcoal">{{ selectedCheckin.workouts_completed }}</span>
              </div>
              <div class="bg-brand-dark p-2.5 rounded-xl border border-brand-charcoal/10">
                <span class="text-[10px] text-brand-muted block">Nutrition</span>
                <span class="font-bold text-brand-charcoal">{{ selectedCheckin.nutrition_days_followed }}</span>
              </div>
              <div class="bg-brand-dark p-2.5 rounded-xl border border-brand-charcoal/10">
                <span class="text-[10px] text-brand-muted block">Avg Steps</span>
                <span class="font-mono font-bold text-brand-charcoal">{{ selectedCheckin.avg_daily_steps.toLocaleString() }}</span>
              </div>
            </div>

            <div class="grid grid-cols-4 gap-2 text-center text-[11px] bg-brand-dark p-2.5 rounded-xl border border-brand-charcoal/10">
              <div><span class="text-brand-muted block">Energy</span><strong>{{ selectedCheckin.energy_level }}/10</strong></div>
              <div><span class="text-brand-muted block">Hunger</span><strong>{{ selectedCheckin.hunger_level }}/10</strong></div>
              <div><span class="text-brand-muted block">Workout</span><strong>{{ selectedCheckin.workout_performance }}/10</strong></div>
              <div><span class="text-brand-muted block">Diet</span><strong>{{ selectedCheckin.nutrition_consistency }}/10</strong></div>
            </div>

            <div v-if="selectedCheckin.experienced_pain === 'Yes'" class="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900">
              <strong>Pain Reported:</strong> {{ selectedCheckin.pain_details }}
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div class="bg-brand-dark p-3 rounded-xl"><strong class="block text-[10px] uppercase text-brand-muted">Biggest Challenge</strong>{{ selectedCheckin.biggest_challenge || '—' }}</div>
              <div class="bg-brand-dark p-3 rounded-xl"><strong class="block text-[10px] uppercase text-brand-muted">What Went Well</strong>{{ selectedCheckin.what_went_well || '—' }}</div>
              <div class="bg-brand-dark p-3 rounded-xl"><strong class="block text-[10px] uppercase text-brand-muted">Improve Next Week</strong>{{ selectedCheckin.improve_next_week || '—' }}</div>
              <div class="bg-brand-dark p-3 rounded-xl"><strong class="block text-[10px] uppercase text-brand-muted">Help Needed</strong>{{ selectedCheckin.help_needed || '—' }}</div>
            </div>
          </div>

          <!-- Step 2: Identify Issues -->
          <div class="space-y-2">
            <h3 class="text-[11px] font-bold uppercase text-brand-charcoal/70">Step 2 · Identify Blockers / Issues</h3>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="tag in issueTags"
                :key="tag"
                type="button"
                @click="toggleIssue(tag)"
                class="px-3 py-1 rounded-full text-[11px] font-bold border transition-all"
                :class="reviewForm.issues.includes(tag) ? 'bg-brand-accent text-white border-brand-accent' : 'bg-brand-dark text-brand-charcoal/75 border-brand-charcoal/15'"
              >
                {{ tag }}
              </button>
            </div>
          </div>

          <!-- Step 3: Personalised Feedback -->
          <div class="space-y-1.5">
            <h3 class="text-[11px] font-bold uppercase text-brand-charcoal/70">Step 3 · Personalised Feedback (Visible to Client) *</h3>
            <textarea
              v-model="reviewForm.feedback"
              rows="3"
              placeholder="Write encouraging, specific coaching feedback for next week..."
              class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl p-3 text-xs text-brand-charcoal focus:outline-none focus:border-brand-accent"
            ></textarea>
          </div>

          <!-- Step 4: Plan Adjustment Decision -->
          <div class="space-y-2">
            <h3 class="text-[11px] font-bold uppercase text-brand-charcoal/70">Step 4 · Next Week Plan Adjustment</h3>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="dec in decisions"
                :key="dec"
                type="button"
                @click="reviewForm.decision = dec"
                class="py-2 px-3 rounded-xl text-xs font-bold border transition-all"
                :class="reviewForm.decision === dec ? 'bg-brand-earth text-white border-brand-earth' : 'bg-brand-dark text-brand-charcoal/75 border-brand-charcoal/15'"
              >
                {{ dec }}
              </button>
            </div>
            <input
              v-model="reviewForm.adjustmentNotes"
              type="text"
              placeholder="Optional adjustment details (e.g. Keep calories at 2000 kcal, aim for 9,000 steps)..."
              class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-xs text-brand-charcoal"
            />
          </div>

          <div class="flex justify-end pt-2">
            <button
              @click="submitReview"
              class="bg-brand-accent hover:bg-brand-earth text-white font-heading font-black text-xs uppercase tracking-wider px-6 py-3 rounded-xl shadow-md transition-all"
            >
              Complete 4-Step Review & Send Feedback
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

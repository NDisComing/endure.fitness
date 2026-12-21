<script setup lang="ts">
import { ref, computed } from 'vue'
import { useEndureStore, type MonthlyAssessment } from '~/composables/useEndureStore'

definePageMeta({
  layout: 'coach',
  middleware: ['auth']
})

useHead({
  title: 'Monthly Reviews & Client Reports | Endure Fitness Coach Hub'
})

const store = useEndureStore()

const filterStatus = ref<'all' | 'pending' | 'published'>('all')
const selected = ref<MonthlyAssessment | null>(null)
const savedBanner = ref('')

const reviewForm = ref({
  starting_weight_kg: 80,
  starting_waist_cm: 88,
  workouts_completed_summary: '11 / 12',
  nutrition_adherence_summary: 'Improving (85%)',
  avg_daily_steps_summary: 8200,
  strength_progress_summary: 'Improving steadily',
  sleep_feedback: 'Good (7h avg)',
  coach_monthly_feedback: '',
  next_month_focus: ''
})

const filteredList = computed(() => {
  return store.monthlyAssessmentsList.value.filter(m => {
    if (filterStatus.value === 'pending') return !m.coach_reviewed
    if (filterStatus.value === 'published') return m.coach_reviewed
    return true
  })
})

const selectAssessment = (item: MonthlyAssessment) => {
  selected.value = item
  reviewForm.value = {
    starting_weight_kg: item.starting_weight_kg || item.weight_kg,
    starting_waist_cm: item.starting_waist_cm || item.waist_cm || 0,
    workouts_completed_summary: item.workouts_completed_summary || '11 / 12',
    nutrition_adherence_summary: item.nutrition_adherence_summary || 'Improving',
    avg_daily_steps_summary: item.avg_daily_steps_summary || 8000,
    strength_progress_summary: item.strength_progress_summary || 'Improving',
    sleep_feedback: item.sleep_feedback || 'Needs more attention',
    coach_monthly_feedback: item.coach_monthly_feedback || '',
    next_month_focus: item.next_month_focus || ''
  }
  savedBanner.value = ''
}

const publishReport = () => {
  if (!selected.value || !reviewForm.value.coach_monthly_feedback.trim()) return
  store.publishMonthlyReview(selected.value.id, {
    starting_weight_kg: reviewForm.value.starting_weight_kg,
    starting_waist_cm: reviewForm.value.starting_waist_cm || undefined,
    workouts_completed_summary: reviewForm.value.workouts_completed_summary,
    nutrition_adherence_summary: reviewForm.value.nutrition_adherence_summary,
    avg_daily_steps_summary: Number(reviewForm.value.avg_daily_steps_summary) || 0,
    strength_progress_summary: reviewForm.value.strength_progress_summary,
    sleep_feedback: reviewForm.value.sleep_feedback,
    coach_monthly_feedback: reviewForm.value.coach_monthly_feedback.trim(),
    next_month_focus: reviewForm.value.next_month_focus.trim()
  })
  savedBanner.value = `Monthly Progress Report published to ${selected.value.client_name}'s PWA!`
  setTimeout(() => (savedBanner.value = ''), 2500)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold text-brand-accent uppercase tracking-widest">Stage 4 · 4-Week Progress Audit</span>
        <h1 class="font-heading font-black text-2xl sm:text-3xl uppercase tracking-tight text-brand-charcoal">
          Monthly Reviews & Client Reports
        </h1>
      </div>

      <div class="flex items-center gap-2 bg-brand-gray p-1 rounded-xl border border-brand-charcoal/10">
        <button
          v-for="f in (['all', 'pending', 'published'] as const)"
          :key="f"
          @click="filterStatus = f"
          class="px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all"
          :class="filterStatus === f ? 'bg-brand-earth text-white' : 'text-brand-charcoal/70 hover:text-brand-charcoal'"
        >
          {{ f }}
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Left: Assessments List -->
      <div class="lg:col-span-4 space-y-3">
        <div v-if="filteredList.length === 0" class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-8 text-center text-xs text-brand-muted">
          No monthly assessments found.
        </div>

        <button
          v-for="item in filteredList"
          :key="item.id"
          @click="selectAssessment(item)"
          class="w-full text-left bg-brand-gray border rounded-2xl p-4 space-y-2 transition-all shadow-sm"
          :class="selected?.id === item.id ? 'border-brand-accent ring-2 ring-brand-accent/20' : 'border-brand-charcoal/10 hover:border-brand-accent/50'"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="font-heading font-bold text-sm text-brand-charcoal">{{ item.client_name }}</span>
            <span
              class="text-[10px] font-bold px-2 py-0.5 rounded-full border"
              :class="item.coach_reviewed ? 'bg-emerald-500/15 text-emerald-800 border-emerald-400' : 'bg-amber-500/15 text-amber-800 border-amber-400'"
            >
              {{ item.coach_reviewed ? 'Published' : 'Needs Review' }}
            </span>
          </div>
          <p class="text-xs font-bold text-brand-accent">{{ item.checkpoint_label }}</p>
          <p class="text-[11px] font-mono text-brand-muted">
            Weight: {{ item.weight_kg }} kg · Waist: {{ item.waist_cm ? `${item.waist_cm} cm` : '—' }}
          </p>
        </button>
      </div>

      <!-- Right: Monthly Review & Report Builder -->
      <div class="lg:col-span-8">
        <div v-if="!selected" class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-10 text-center text-xs text-brand-muted">
          Select a client's 4-week assessment on the left to review measurements and publish their Monthly Progress Report.
        </div>

        <div v-else class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-6 shadow-md space-y-5">
          <div class="flex items-center justify-between border-b border-brand-charcoal/10 pb-3">
            <div>
              <span class="text-[10px] font-bold uppercase text-brand-accent">{{ selected.checkpoint_label }}</span>
              <h2 class="font-heading font-black text-xl text-brand-charcoal">{{ selected.client_name }}</h2>
            </div>
            <span class="text-xs font-mono text-brand-muted">{{ new Date(selected.submitted_at).toLocaleDateString() }}</span>
          </div>

          <div v-if="savedBanner" class="p-3 bg-emerald-500/15 border border-emerald-500 text-emerald-800 rounded-xl text-xs font-bold">
            {{ savedBanner }}
          </div>

          <!-- Submitted Body Measurements -->
          <div class="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs bg-brand-dark p-3 rounded-2xl border border-brand-charcoal/10">
            <div><span class="text-[10px] text-brand-muted block">Weight</span><strong class="font-mono">{{ selected.weight_kg }}kg</strong></div>
            <div><span class="text-[10px] text-brand-muted block">Waist</span><strong class="font-mono">{{ selected.waist_cm || '—' }}cm</strong></div>
            <div><span class="text-[10px] text-brand-muted block">Hip</span><strong class="font-mono">{{ selected.hip_cm || '—' }}cm</strong></div>
            <div><span class="text-[10px] text-brand-muted block">Chest</span><strong class="font-mono">{{ selected.chest_cm || '—' }}cm</strong></div>
            <div><span class="text-[10px] text-brand-muted block">Thigh</span><strong class="font-mono">{{ selected.thigh_cm || '—' }}cm</strong></div>
            <div><span class="text-[10px] text-brand-muted block">Arm</span><strong class="font-mono">{{ selected.arm_cm || '—' }}cm</strong></div>
          </div>

          <!-- Client's Monthly Reflection -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div class="bg-brand-dark p-3 rounded-xl">
              <strong class="text-[10px] uppercase text-brand-muted block">Client's Biggest Win</strong>
              {{ selected.biggest_achievement || '—' }}
            </div>
            <div class="bg-brand-dark p-3 rounded-xl">
              <strong class="text-[10px] uppercase text-brand-muted block">Client's Focus for Next Month</strong>
              {{ selected.improve_next_month || '—' }}
            </div>
          </div>

          <!-- Coach Report Builder Fields -->
          <div class="space-y-3 pt-2 border-t border-brand-charcoal/10">
            <h3 class="text-xs font-bold uppercase text-brand-accent">Coach's Monthly Review & Report Fields</h3>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Starting Weight (kg)</label>
                <input v-model.number="reviewForm.starting_weight_kg" type="number" step="0.1" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-2.5 py-2 font-mono" />
              </div>
              <div>
                <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Starting Waist (cm)</label>
                <input v-model.number="reviewForm.starting_waist_cm" type="number" step="0.1" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-2.5 py-2 font-mono" />
              </div>
              <div>
                <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Workouts Done</label>
                <input v-model="reviewForm.workouts_completed_summary" type="text" placeholder="11 / 12" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-2.5 py-2" />
              </div>
              <div>
                <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Avg Daily Steps</label>
                <input v-model.number="reviewForm.avg_daily_steps_summary" type="number" step="100" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-2.5 py-2 font-mono" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Nutrition Adherence</label>
                <input v-model="reviewForm.nutrition_adherence_summary" type="text" placeholder="Improving (85%)" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-2.5 py-2" />
              </div>
              <div>
                <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Strength / Performance</label>
                <input v-model="reviewForm.strength_progress_summary" type="text" placeholder="Improving" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-2.5 py-2" />
              </div>
              <div>
                <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Sleep Feedback</label>
                <input v-model="reviewForm.sleep_feedback" type="text" placeholder="Needs more attention" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-2.5 py-2" />
              </div>
            </div>

            <div>
              <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Coach's Monthly Feedback Summary *</label>
              <textarea
                v-model="reviewForm.coach_monthly_feedback"
                rows="3"
                placeholder="Summarize the client's 4-week wins, adherence, and why we are keeping or adjusting the plan..."
                class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl p-3 text-xs text-brand-charcoal"
              ></textarea>
            </div>

            <div>
              <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Next Month's Focus & Adjustments</label>
              <input
                v-model="reviewForm.next_month_focus"
                type="text"
                placeholder="e.g. Maintain consistency and review calorie targets at Week 6."
                class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-xs text-brand-charcoal"
              />
            </div>

            <div class="flex justify-end pt-2">
              <button
                @click="publishReport"
                class="bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-xs uppercase tracking-wider px-6 py-3 rounded-xl shadow-md transition-all"
              >
                Publish Monthly Report to Client PWA
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useEndureStore, type WorkoutSessionLog } from '~/composables/useEndureStore'
import { useSupabase } from '~/composables/useSupabase'

definePageMeta({
  layout: 'coach',
  middleware: ['auth']
})

useHead({
  title: 'Client Workout Logs | Endure Fitness Coach Hub'
})

const store = useEndureStore()
const { supabase, isConfigured } = useSupabase()

const filterMode = ref<'all' | 'pending' | 'reviewed'>('all')
const feedbackDrafts = ref<Record<string, string>>({})
const savedToast = ref('')
const loading = ref(false)

onMounted(async () => {
  if (isConfigured && supabase && !store.isDemoAccount.value) {
    loading.value = true
    try {
      const { data, error } = await supabase
        .from('workout_sessions')
        .select('*')
        .order('completed_at', { ascending: false })
      if (!error && data) {
        store.setWorkoutSessions(data as WorkoutSessionLog[])
      }
    } finally {
      loading.value = false
    }
  }
})

const filteredSessions = computed(() => {
  return store.workoutSessionsList.value.filter(s => {
    if (filterMode.value === 'pending') return !s.coach_reviewed
    if (filterMode.value === 'reviewed') return s.coach_reviewed
    return true
  })
})

const formatDuration = (secs: number) => {
  const mins = Math.round(secs / 60)
  return `${mins} min`
}

const sendFeedback = async (session: WorkoutSessionLog) => {
  const comment = (feedbackDrafts.value[session.id] ?? session.coach_comment ?? '').trim()
  if (!comment) return

  store.reviewWorkoutSession(session.id, comment)

  if (isConfigured && supabase && !store.isDemoAccount.value) {
    await supabase
      .from('workout_sessions')
      .update({
        coach_reviewed: true,
        coach_comment: comment,
        reviewed_at: new Date().toISOString()
      })
      .eq('id', session.id)
  }

  savedToast.value = `Feedback sent to ${session.client_name}!`
  setTimeout(() => (savedToast.value = ''), 2500)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold text-brand-accent uppercase tracking-widest">Live Training Feed</span>
        <h1 class="font-heading font-black text-2xl sm:text-3xl uppercase tracking-tight text-brand-charcoal">
          Client Workout Logs
        </h1>
      </div>

      <div class="flex items-center gap-1.5 bg-brand-gray p-1 rounded-xl border border-brand-charcoal/10">
        <button
          v-for="m in (['all', 'pending', 'reviewed'] as const)"
          :key="m"
          @click="filterMode = m"
          class="px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all"
          :class="filterMode === m ? 'bg-brand-earth text-white' : 'text-brand-charcoal/70'"
        >
          {{ m }}
        </button>
      </div>
    </div>

    <div v-if="savedToast" class="p-3.5 bg-emerald-500/15 border border-emerald-500 text-emerald-900 rounded-2xl text-xs font-bold">
      {{ savedToast }}
    </div>

    <div v-if="loading" class="p-10 text-center text-xs text-brand-muted">Loading submitted client workouts...</div>

    <div v-else-if="filteredSessions.length === 0" class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-10 text-center text-xs text-brand-muted">
      No workout logs yet. When clients finish a workout on their mobile PWA, it will appear here immediately!
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="session in filteredSessions"
        :key="session.id"
        class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-5 shadow-sm space-y-4"
      >
        <div class="flex flex-wrap items-start justify-between gap-3 border-b border-brand-charcoal/10 pb-3">
          <div>
            <div class="flex items-center gap-2">
              <span v-if="session.client_code" class="font-mono text-[10px] font-bold bg-brand-earth text-white px-1.5 py-0.5 rounded">
                {{ session.client_code }}
              </span>
              <h3 class="font-heading font-black text-lg text-brand-charcoal">
                {{ session.client_name }} — {{ session.title }}
              </h3>
            </div>
            <p class="text-[11px] font-mono text-brand-muted mt-0.5">
              {{ new Date(session.completed_at).toLocaleString() }}
            </p>
          </div>

          <span
            class="text-[10px] font-bold px-2.5 py-1 rounded-full border"
            :class="session.coach_reviewed ? 'bg-emerald-500/15 text-emerald-800 border-emerald-400' : 'bg-amber-500/15 text-amber-800 border-amber-400'"
          >
            {{ session.coach_reviewed ? 'Reviewed' : 'Needs Review' }}
          </span>
        </div>

        <!-- Session Stats -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div class="bg-brand-dark p-2.5 rounded-xl border border-brand-charcoal/10">
            <span class="text-[10px] text-brand-muted block">Duration</span>
            <strong class="font-mono">{{ formatDuration(session.duration_seconds) }}</strong>
          </div>
          <div class="bg-brand-dark p-2.5 rounded-xl border border-brand-charcoal/10">
            <span class="text-[10px] text-brand-muted block">Total Volume</span>
            <strong class="font-mono text-brand-accent">{{ session.total_volume_kg.toLocaleString() }} kg</strong>
          </div>
          <div class="bg-brand-dark p-2.5 rounded-xl border border-brand-charcoal/10">
            <span class="text-[10px] text-brand-muted block">Completed Sets</span>
            <strong class="font-mono">{{ session.total_sets }}</strong>
          </div>
          <div class="bg-brand-dark p-2.5 rounded-xl border border-brand-charcoal/10">
            <span class="text-[10px] text-brand-muted block">Session RPE</span>
            <strong class="font-mono">{{ session.rpe ? `${session.rpe} / 10` : '—' }}</strong>
          </div>
        </div>

        <div v-if="session.client_notes" class="p-3 bg-brand-sand/50 border border-brand-charcoal/10 rounded-xl text-xs text-brand-charcoal">
          <strong class="text-[10px] uppercase text-brand-muted block">Client Note</strong>
          "{{ session.client_notes }}"
        </div>

        <!-- Set-by-Set Lifts -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
          <div
            v-for="ex in session.exercises"
            :key="ex.exercise_id"
            class="bg-brand-dark p-3 rounded-2xl border border-brand-charcoal/10 space-y-1.5"
          >
            <div class="flex items-center justify-between">
              <p class="font-bold text-brand-charcoal">{{ ex.title }}</p>
              <span class="text-[10px] text-brand-accent font-bold">{{ ex.category }}</span>
            </div>
            <div class="flex flex-wrap gap-1.5 font-mono text-[11px]">
              <span
                v-for="s in ex.sets"
                :key="s.setNum"
                class="bg-brand-cream px-2 py-0.5 rounded border border-brand-charcoal/10 text-brand-charcoal"
              >
                S{{ s.setNum }}: {{ s.weight }}kg × {{ s.reps }}
              </span>
            </div>
          </div>
        </div>

        <!-- Coach Feedback Input -->
        <div class="flex flex-col sm:flex-row gap-2 pt-2 border-t border-brand-charcoal/10">
          <input
            :value="feedbackDrafts[session.id] ?? session.coach_comment ?? ''"
            @input="feedbackDrafts[session.id] = ($event.target as HTMLInputElement).value"
            type="text"
            placeholder="Write progression tip or form cue for this client..."
            class="flex-1 bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3.5 py-2.5 text-xs text-brand-charcoal focus:outline-none focus:border-brand-accent"
          />
          <button
            @click="sendFeedback(session)"
            class="bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-xs uppercase tracking-wider px-5 py-2.5 rounded-xl shadow-sm transition-all shrink-0"
          >
            {{ session.coach_reviewed ? 'Update Feedback' : 'Send Feedback' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

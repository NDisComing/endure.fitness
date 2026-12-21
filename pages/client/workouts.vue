<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  useEndureStore,
  type LoggedWorkoutExercise,
  type WorkoutSessionLog
} from '~/composables/useEndureStore'
import { useSupabase } from '~/composables/useSupabase'
import { useAuth } from '~/composables/useAuth'

definePageMeta({
  layout: 'client',
  middleware: ['auth']
})

useHead({
  title: 'Workout Tracker | Endure Fitness PWA',
  meta: [
    { name: 'description', content: 'Hevy-style mobile workout tracker with live volume, rest timer, previous set memory, and coach feedback.' }
  ]
})

const store = useEndureStore()
const auth = useAuth()
const { supabase, isConfigured } = useSupabase()

const activeTab = ref<'log' | 'history'>('log')

// Active Hevy-style Workout State
const isWorkoutActive = ref(false)
const workoutTitle = ref('Push Day A')
const elapsedSeconds = ref(0)
const activeExercises = ref<LoggedWorkoutExercise[]>([])
let durationTimer: any = null

// Auto Rest Timer State
const restRemaining = ref(0)
let restTimer: any = null

// Modals
const showAddExerciseModal = ref(false)
const exerciseSearch = ref('')
const customExerciseName = ref('')
const customExerciseCategory = ref('Chest')
const showFinishModal = ref(false)
const finishRpe = ref(8)
const finishNotes = ref('')
const savingWorkout = ref(false)
const toastMsg = ref('')

// Expanded history cards
const expandedSessionId = ref<string | null>(null)

// Built-in Exercise Catalog (searchable in + Add Exercise)
const exerciseCatalog = [
  { id: 'cat-1', title: 'Incline Dumbbell Press', category: 'Chest', rest: 90 },
  { id: 'cat-2', title: 'Barbell Bench Press', category: 'Chest', rest: 120 },
  { id: 'cat-3', title: 'Cable Chest Fly', category: 'Chest', rest: 60 },
  { id: 'cat-4', title: 'Lat Pulldown', category: 'Back', rest: 90 },
  { id: 'cat-5', title: 'Seated Cable Row', category: 'Back', rest: 90 },
  { id: 'cat-6', title: 'Dumbbell Row', category: 'Back', rest: 75 },
  { id: 'cat-7', title: 'Barbell Back Squat', category: 'Legs', rest: 150 },
  { id: 'cat-8', title: 'Romanian Deadlift (RDL)', category: 'Legs', rest: 120 },
  { id: 'cat-9', title: 'Leg Press', category: 'Legs', rest: 90 },
  { id: 'cat-10', title: 'Bulgarian Split Squat', category: 'Legs', rest: 90 },
  { id: 'cat-11', title: 'Dumbbell Shoulder Press', category: 'Shoulders', rest: 90 },
  { id: 'cat-12', title: 'Dumbbell Lateral Raise', category: 'Shoulders', rest: 60 },
  { id: 'cat-13', title: 'Dumbbell Bicep Curl', category: 'Arms', rest: 60 },
  { id: 'cat-14', title: 'Cable Tricep Pushdown', category: 'Arms', rest: 60 },
  { id: 'cat-15', title: 'Plank / Cable Crunch', category: 'Core', rest: 60 }
]

const routineTemplates = [
  {
    name: 'Push Day A',
    subtitle: 'Chest, Shoulders & Triceps',
    items: ['Incline Dumbbell Press', 'Dumbbell Shoulder Press', 'Dumbbell Lateral Raise', 'Cable Tricep Pushdown']
  },
  {
    name: 'Pull Day A',
    subtitle: 'Back, Rear Delts & Biceps',
    items: ['Lat Pulldown', 'Seated Cable Row', 'Dumbbell Row', 'Dumbbell Bicep Curl']
  },
  {
    name: 'Lower Body',
    subtitle: 'Quads, Glutes & Hamstrings',
    items: ['Barbell Back Squat', 'Romanian Deadlift (RDL)', 'Leg Press', 'Bulgarian Split Squat']
  },
  {
    name: 'Full Body A',
    subtitle: 'Efficient 3x/Week Split',
    items: ['Barbell Back Squat', 'Incline Dumbbell Press', 'Lat Pulldown', 'Dumbbell Lateral Raise']
  }
]

const filteredCatalog = computed(() => {
  const q = exerciseSearch.value.trim().toLowerCase()
  if (!q) return exerciseCatalog
  return exerciseCatalog.filter(
    e => e.title.toLowerCase().includes(q) || e.category.toLowerCase().includes(q)
  )
})

// Live Hevy Metrics
const liveCompletedSets = computed(() => {
  return activeExercises.value.reduce(
    (sum, ex) => sum + ex.sets.filter(s => s.completed).length,
    0
  )
})

const liveTotalVolume = computed(() => {
  return activeExercises.value.reduce(
    (sum, ex) =>
      sum +
      ex.sets
        .filter(s => s.completed)
        .reduce((sSum, s) => sSum + (Number(s.weight) || 0) * (Number(s.reps) || 0), 0),
    0
  )
})

const formatDuration = (secs: number) => {
  const hrs = Math.floor(secs / 3600)
  const mins = Math.floor((secs % 3600) / 60)
  const rem = secs % 60
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}m`
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
}

const startTimers = () => {
  if (durationTimer) clearInterval(durationTimer)
  durationTimer = setInterval(() => {
    elapsedSeconds.value++
  }, 1000)
}

const triggerRestTimer = (seconds: number) => {
  if (restTimer) clearInterval(restTimer)
  restRemaining.value = seconds
  restTimer = setInterval(() => {
    if (restRemaining.value > 0) restRemaining.value--
    else {
      clearInterval(restTimer)
      restTimer = null
    }
  }, 1000)
}

const adjustRest = (delta: number) => {
  restRemaining.value = Math.max(0, restRemaining.value + delta)
  if (restRemaining.value === 0 && restTimer) {
    clearInterval(restTimer)
    restTimer = null
  }
}

const buildExerciseEntry = (title: string, category: string, restSeconds = 90): LoggedWorkoutExercise => {
  const prev = store.getPreviousExerciseSets(title)
  const initialSets =
    prev.length > 0
      ? prev.map((p, idx) => ({
          setNum: idx + 1,
          weight: p.weight,
          reps: p.reps,
          completed: false
        }))
      : [
          { setNum: 1, weight: 0, reps: 10, completed: false },
          { setNum: 2, weight: 0, reps: 10, completed: false },
          { setNum: 3, weight: 0, reps: 10, completed: false }
        ]

  return {
    exercise_id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    category,
    rest_seconds: restSeconds,
    sets: initialSets
  }
}

const startEmptyWorkout = () => {
  workoutTitle.value = 'Freestyle Workout'
  activeExercises.value = []
  elapsedSeconds.value = 0
  isWorkoutActive.value = true
  startTimers()
  showAddExerciseModal.value = true
}

const startRoutine = (routine: (typeof routineTemplates)[number]) => {
  workoutTitle.value = routine.name
  activeExercises.value = routine.items.map(name => {
    const found = exerciseCatalog.find(e => e.title === name)
    return buildExerciseEntry(name, found?.category || 'Strength', found?.rest || 90)
  })
  elapsedSeconds.value = 0
  isWorkoutActive.value = true
  startTimers()
}

const addCatalogExercise = (item: { title: string; category: string; rest: number }) => {
  activeExercises.value.push(buildExerciseEntry(item.title, item.category, item.rest))
  showAddExerciseModal.value = false
  exerciseSearch.value = ''
}

const addCustomExercise = () => {
  if (!customExerciseName.value.trim()) return
  activeExercises.value.push(
    buildExerciseEntry(customExerciseName.value.trim(), customExerciseCategory.value, 90)
  )
  customExerciseName.value = ''
  showAddExerciseModal.value = false
}

const removeExercise = (index: number) => {
  activeExercises.value.splice(index, 1)
}

const addSet = (ex: LoggedWorkoutExercise) => {
  const last = ex.sets[ex.sets.length - 1]
  ex.sets.push({
    setNum: ex.sets.length + 1,
    weight: last ? last.weight : 0,
    reps: last ? last.reps : 10,
    completed: false
  })
}

const removeSet = (ex: LoggedWorkoutExercise, setIndex: number) => {
  ex.sets.splice(setIndex, 1)
  ex.sets.forEach((s, i) => (s.setNum = i + 1))
}

const toggleSet = (ex: LoggedWorkoutExercise, setIndex: number) => {
  const set = ex.sets[setIndex]
  set.completed = !set.completed
  if (set.completed) {
    triggerRestTimer(ex.rest_seconds || 90)
  }
}

const getPrevLabel = (exerciseTitle: string, setIndex: number) => {
  const prev = store.getPreviousExerciseSets(exerciseTitle)
  const match = prev[setIndex]
  if (!match) return '—'
  return `${match.weight}kg × ${match.reps}`
}

const discardWorkout = () => {
  if (!confirm('Discard this active workout?')) return
  if (durationTimer) clearInterval(durationTimer)
  if (restTimer) clearInterval(restTimer)
  restRemaining.value = 0
  isWorkoutActive.value = false
  activeExercises.value = []
}

const finishAndSubmitWorkout = async () => {
  if (liveCompletedSets.value === 0) {
    alert('Check off at least 1 completed set before finishing!')
    return
  }
  savingWorkout.value = true
  try {
    const saved = store.saveCompletedWorkout({
      title: workoutTitle.value,
      duration_seconds: Math.max(60, elapsedSeconds.value),
      rpe: finishRpe.value,
      client_notes: finishNotes.value,
      exercises: JSON.parse(JSON.stringify(activeExercises.value))
    })

    // Sync to Supabase workout_sessions so Coach Yondy receives it live!
    if (isConfigured && supabase && auth.authUser.value && !store.isDemoAccount.value) {
      await supabase.from('workout_sessions').insert({
        client_id: auth.authUser.value.id,
        client_name: auth.authProfile.value?.full_name || saved.client_name,
        title: saved.title,
        duration_seconds: saved.duration_seconds,
        total_volume_kg: saved.total_volume_kg,
        total_sets: saved.total_sets,
        rpe: saved.rpe,
        client_notes: saved.client_notes,
        exercises: saved.exercises,
        coach_reviewed: false
      })
    }

    if (durationTimer) clearInterval(durationTimer)
    if (restTimer) clearInterval(restTimer)
    restRemaining.value = 0
    isWorkoutActive.value = false
    showFinishModal.value = false
    activeExercises.value = []
    finishNotes.value = ''
    activeTab.value = 'history'
    toastMsg.value = 'Workout saved & sent to Coach Yondy!'
    setTimeout(() => (toastMsg.value = ''), 4000)
  } finally {
    savingWorkout.value = false
  }
}

// Fetch live workout history from Supabase for real clients (to see Coach feedback too!)
onMounted(async () => {
  if (isConfigured && supabase && auth.authUser.value && !store.isDemoAccount.value) {
    const { data, error } = await supabase
      .from('workout_sessions')
      .select('*')
      .eq('client_id', auth.authUser.value.id)
      .order('completed_at', { ascending: false })
    if (!error && data && data.length > 0) {
      store.setWorkoutSessions(data as WorkoutSessionLog[])
    }
  }
})

onUnmounted(() => {
  if (durationTimer) clearInterval(durationTimer)
  if (restTimer) clearInterval(restTimer)
})
</script>

<template>
  <div class="space-y-5 pb-6">
    <!-- Toast Confirmation -->
    <div v-if="toastMsg" class="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl text-xs font-bold flex items-center gap-2">
      <Icon name="ph:check-circle-fill" class="w-4 h-4 text-emerald-600 shrink-0" />
      <span>{{ toastMsg }}</span>
    </div>

    <!-- ACTIVE HEVY-STYLE WORKOUT SESSION -->
    <template v-if="isWorkoutActive">
      <!-- Sticky Live Session Bar -->
      <div class="sticky top-[62px] z-30 bg-brand-earth text-white rounded-3xl p-4 shadow-xl space-y-3">
        <div class="flex items-center justify-between gap-2">
          <input
            v-model="workoutTitle"
            type="text"
            class="bg-transparent font-heading font-black text-lg uppercase text-white focus:outline-none border-b border-white/20 focus:border-brand-sand w-full mr-2"
          />
          <button
            @click="showFinishModal = true"
            class="bg-emerald-500 hover:bg-emerald-600 text-white font-heading font-black text-xs uppercase tracking-wider px-4 py-2 rounded-xl shadow-sm shrink-0 active:scale-95 transition-all"
          >
            Finish
          </button>
        </div>

        <div class="grid grid-cols-3 gap-2 text-center bg-white/10 rounded-2xl py-2 px-2">
          <div>
            <span class="text-[9px] uppercase tracking-wider text-brand-sand/80 block">Duration</span>
            <span class="font-mono font-bold text-sm">{{ formatDuration(elapsedSeconds) }}</span>
          </div>
          <div>
            <span class="text-[9px] uppercase tracking-wider text-brand-sand/80 block">Volume</span>
            <span class="font-mono font-bold text-sm">{{ liveTotalVolume.toLocaleString() }} kg</span>
          </div>
          <div>
            <span class="text-[9px] uppercase tracking-wider text-brand-sand/80 block">Sets</span>
            <span class="font-mono font-bold text-sm">{{ liveCompletedSets }}</span>
          </div>
        </div>

        <!-- Built-in Floating Rest Timer -->
        <div
          v-if="restRemaining > 0"
          class="bg-brand-accent/90 rounded-2xl px-3.5 py-2 flex items-center justify-between text-xs"
        >
          <div class="flex items-center gap-2">
            <Icon name="ph:timer-fill" class="w-4 h-4 text-brand-sand animate-pulse" />
            <span class="font-bold">Rest:</span>
            <span class="font-mono font-black text-sm text-brand-sand">{{ formatDuration(restRemaining) }}</span>
          </div>
          <div class="flex items-center gap-1.5">
            <button @click="adjustRest(-15)" class="bg-white/15 px-2 py-0.5 rounded-lg font-bold text-[10px]">-15s</button>
            <button @click="adjustRest(15)" class="bg-white/15 px-2 py-0.5 rounded-lg font-bold text-[10px]">+15s</button>
            <button @click="adjustRest(-restRemaining)" class="bg-white/25 px-2 py-0.5 rounded-lg font-bold text-[10px]">Skip</button>
          </div>
        </div>
      </div>

      <!-- Exercise Logging Cards (Hevy Table) -->
      <div class="space-y-4">
        <div
          v-if="activeExercises.length === 0"
          class="bg-brand-cream border border-dashed border-brand-charcoal/20 rounded-3xl p-8 text-center space-y-2"
        >
          <p class="text-xs text-brand-muted">No exercises added yet.</p>
          <button
            @click="showAddExerciseModal = true"
            class="bg-brand-earth text-white font-bold text-xs px-4 py-2 rounded-xl"
          >
            + Add Your First Exercise
          </button>
        </div>

        <div
          v-for="(ex, exIdx) in activeExercises"
          :key="ex.exercise_id"
          class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-4 shadow-sm space-y-3"
        >
          <!-- Exercise Header -->
          <div class="flex items-center justify-between gap-2">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-brand-accent">{{ ex.category }}</span>
              <h3 class="font-heading font-black text-base text-brand-charcoal leading-tight">{{ ex.title }}</h3>
            </div>
            <button
              @click="removeExercise(exIdx)"
              class="text-brand-charcoal/40 hover:text-red-600 p-1"
              title="Remove exercise"
            >
              <Icon name="ph:trash-bold" class="w-4 h-4" />
            </button>
          </div>

          <!-- Hevy 5-Column Set Table -->
          <div class="space-y-1.5">
            <div class="grid grid-cols-12 gap-1.5 text-[10px] font-bold uppercase text-brand-muted px-1 text-center">
              <span class="col-span-1">Set</span>
              <span class="col-span-3">Prev</span>
              <span class="col-span-3">KG</span>
              <span class="col-span-3">Reps</span>
              <span class="col-span-2">Done</span>
            </div>

            <div
              v-for="(set, setIdx) in ex.sets"
              :key="set.setNum"
              class="grid grid-cols-12 gap-1.5 items-center py-1.5 px-1 rounded-xl transition-colors"
              :class="set.completed ? 'bg-emerald-500/15' : 'bg-brand-dark/70'"
            >
              <button
                type="button"
                @click="removeSet(ex, setIdx)"
                class="col-span-1 text-center font-mono font-bold text-xs text-brand-charcoal/70 hover:text-red-600"
                title="Tap to delete set"
              >
                {{ set.setNum }}
              </button>

              <span class="col-span-3 text-center font-mono text-[10px] text-brand-muted truncate">
                {{ getPrevLabel(ex.title, setIdx) }}
              </span>

              <input
                v-model.number="set.weight"
                type="number"
                step="0.5"
                min="0"
                class="col-span-3 bg-white border border-brand-charcoal/15 rounded-lg py-1.5 px-1 text-center font-mono font-bold text-xs text-brand-charcoal focus:outline-none focus:border-brand-accent"
              />

              <input
                v-model.number="set.reps"
                type="number"
                min="0"
                class="col-span-3 bg-white border border-brand-charcoal/15 rounded-lg py-1.5 px-1 text-center font-mono font-bold text-xs text-brand-charcoal focus:outline-none focus:border-brand-accent"
              />

              <div class="col-span-2 flex justify-center">
                <button
                  type="button"
                  @click="toggleSet(ex, setIdx)"
                  class="w-8 h-8 rounded-xl flex items-center justify-center transition-all active:scale-90"
                  :class="set.completed ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white border border-brand-charcoal/20 text-brand-charcoal/40'"
                >
                  <Icon name="ph:check-bold" class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            @click="addSet(ex)"
            class="w-full py-2 rounded-xl bg-brand-dark hover:bg-brand-charcoal/5 border border-brand-charcoal/10 text-xs font-bold text-brand-accent transition-colors"
          >
            + Add Set
          </button>
        </div>
      </div>

      <!-- Bottom Session Actions -->
      <div class="space-y-2.5 pt-1">
        <button
          type="button"
          @click="showAddExerciseModal = true"
          class="w-full bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-xs uppercase tracking-wider py-3.5 rounded-2xl shadow-md transition-all flex items-center justify-center gap-1.5"
        >
          <Icon name="ph:plus-bold" class="w-4 h-4" />
          <span>Add Exercise</span>
        </button>

        <button
          type="button"
          @click="discardWorkout"
          class="w-full py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors"
        >
          Discard Workout
        </button>
      </div>
    </template>

    <!-- NON-ACTIVE STATE: START WORKOUT OR VIEW HISTORY -->
    <template v-else>
      <!-- Header & Tabs -->
      <div class="space-y-3">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">Hevy-Style Logbook</span>
          <h2 class="font-heading font-black text-2xl uppercase tracking-tight text-brand-charcoal">
            Workouts
          </h2>
          <p class="text-xs text-brand-muted">Track sets, reps, weight & rest — synced straight to Coach Yondy.</p>
        </div>

        <div class="grid grid-cols-2 gap-1.5 bg-brand-gray p-1 rounded-2xl border border-brand-charcoal/10">
          <button
            @click="activeTab = 'log'"
            class="py-2 rounded-xl text-xs font-bold transition-all"
            :class="activeTab === 'log' ? 'bg-brand-earth text-white shadow-sm' : 'text-brand-charcoal/70'"
          >
            Start Workout
          </button>
          <button
            @click="activeTab = 'history'"
            class="py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
            :class="activeTab === 'history' ? 'bg-brand-earth text-white shadow-sm' : 'text-brand-charcoal/70'"
          >
            <span>My History</span>
            <span class="text-[10px] px-1.5 py-0.5 rounded-full" :class="activeTab === 'history' ? 'bg-white/20 text-white' : 'bg-brand-accent/15 text-brand-accent'">
              {{ store.activeClientWorkoutSessions.value.length }}
            </span>
          </button>
        </div>
      </div>

      <!-- TAB 1: START WORKOUT -->
      <div v-if="activeTab === 'log'" class="space-y-5">
        <!-- Quick Start Empty Workout -->
        <button
          @click="startEmptyWorkout"
          class="w-full bg-brand-earth hover:bg-brand-accent text-white rounded-3xl p-5 shadow-lg transition-all active:scale-98 flex items-center justify-between"
        >
          <div class="flex items-center gap-3 text-left">
            <div class="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Icon name="ph:plus-bold" class="w-6 h-6 text-brand-sand" />
            </div>
            <div>
              <h3 class="font-heading font-black text-lg uppercase leading-tight">Start Empty Workout</h3>
              <p class="text-xs text-white/75">Log any exercises live with auto rest timer</p>
            </div>
          </div>
          <Icon name="ph:play-fill" class="w-5 h-5 text-brand-sand shrink-0" />
        </button>

        <!-- Quick Routine Templates -->
        <div class="space-y-3">
          <div class="flex items-center justify-between px-1">
            <h3 class="font-heading font-bold text-sm uppercase text-brand-charcoal">My Routines</h3>
            <span class="text-[11px] text-brand-muted">Tap to start</span>
          </div>

          <div class="space-y-2.5">
            <div
              v-for="routine in routineTemplates"
              :key="routine.name"
              class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-4 shadow-sm space-y-3"
            >
              <div class="flex items-start justify-between gap-2">
                <div>
                  <h4 class="font-heading font-black text-base text-brand-charcoal">{{ routine.name }}</h4>
                  <p class="text-[11px] text-brand-muted">{{ routine.subtitle }}</p>
                </div>
                <button
                  @click="startRoutine(routine)"
                  class="bg-brand-accent hover:bg-brand-earth text-white font-heading font-black text-xs uppercase tracking-wider px-4 py-2 rounded-xl transition-all active:scale-95 shrink-0"
                >
                  Start
                </button>
              </div>
              <p class="text-[11px] text-brand-charcoal/70 truncate">
                {{ routine.items.join(' · ') }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: WORKOUT HISTORY LOGBOOK -->
      <div v-else class="space-y-3">
        <div
          v-if="store.activeClientWorkoutSessions.value.length === 0"
          class="bg-brand-cream border border-dashed border-brand-charcoal/20 rounded-3xl p-8 text-center space-y-3"
        >
          <Icon name="ph:barbell-bold" class="w-9 h-9 text-brand-accent mx-auto" />
          <div>
            <h3 class="font-heading font-black text-base uppercase text-brand-charcoal">No Workouts Logged Yet</h3>
            <p class="text-xs text-brand-muted mt-1">Complete your first workout to track volume, personal records, and receive Coach Yondy's review.</p>
          </div>
          <button
            @click="activeTab = 'log'"
            class="bg-brand-earth text-white font-heading font-black text-xs uppercase px-5 py-2.5 rounded-xl"
          >
            Start First Workout
          </button>
        </div>

        <div
          v-for="session in store.activeClientWorkoutSessions.value"
          :key="session.id"
          class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-4 shadow-sm space-y-3"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <h4 class="font-heading font-black text-base text-brand-charcoal">{{ session.title }}</h4>
              <p class="text-[10px] font-mono text-brand-muted">
                {{ new Date(session.completed_at).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) }}
              </p>
            </div>
            <span
              class="text-[10px] font-bold px-2.5 py-0.5 rounded-full border"
              :class="session.coach_reviewed ? 'bg-emerald-500/15 text-emerald-800 border-emerald-400' : 'bg-brand-dark text-brand-muted border-brand-charcoal/15'"
            >
              {{ session.coach_reviewed ? 'Coach Reviewed' : 'Sent to Coach' }}
            </span>
          </div>

          <div class="grid grid-cols-3 gap-2 bg-brand-dark p-2.5 rounded-2xl text-center text-xs">
            <div>
              <span class="text-[10px] text-brand-muted block">Time</span>
              <strong class="font-mono">{{ formatDuration(session.duration_seconds) }}</strong>
            </div>
            <div>
              <span class="text-[10px] text-brand-muted block">Volume</span>
              <strong class="font-mono text-brand-accent">{{ session.total_volume_kg.toLocaleString() }} kg</strong>
            </div>
            <div>
              <span class="text-[10px] text-brand-muted block">Sets</span>
              <strong class="font-mono">{{ session.total_sets }}</strong>
            </div>
          </div>

          <!-- Coach Feedback Banner -->
          <div v-if="session.coach_comment" class="p-3 bg-brand-sand/60 border border-brand-accent/30 rounded-2xl text-xs space-y-1">
            <span class="text-[10px] font-bold uppercase text-brand-accent flex items-center gap-1">
              <Icon name="ph:chat-circle-text-fill" class="w-3.5 h-3.5" />
              Coach Yondy's Note
            </span>
            <p class="text-brand-charcoal leading-snug">{{ session.coach_comment }}</p>
          </div>

          <!-- Expandable Exercise Breakdown -->
          <button
            @click="expandedSessionId = expandedSessionId === session.id ? null : session.id"
            class="text-[11px] font-bold text-brand-accent hover:underline"
          >
            {{ expandedSessionId === session.id ? 'Hide Sets ▲' : `View ${session.exercises.length} Exercises ▼` }}
          </button>

          <div v-if="expandedSessionId === session.id" class="space-y-2 pt-2 border-t border-brand-charcoal/10 text-xs">
            <div v-for="ex in session.exercises" :key="ex.exercise_id" class="bg-brand-dark p-2.5 rounded-xl space-y-1">
              <p class="font-bold text-brand-charcoal">{{ ex.title }}</p>
              <div class="flex flex-wrap gap-1.5 font-mono text-[11px] text-brand-muted">
                <span v-for="s in ex.sets" :key="s.setNum" class="bg-brand-cream px-2 py-0.5 rounded border border-brand-charcoal/10">
                  {{ s.weight }}kg × {{ s.reps }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ADD EXERCISE MODAL -->
    <div v-if="showAddExerciseModal" class="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div class="fixed inset-0 bg-black/60 backdrop-blur-sm" @click="showAddExerciseModal = false"></div>
      <div class="relative w-full max-w-md max-h-[82vh] flex flex-col bg-brand-cream rounded-3xl p-5 shadow-2xl z-10 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="font-heading font-black text-xl uppercase text-brand-charcoal">Add Exercise</h3>
          <button @click="showAddExerciseModal = false" class="p-1 text-brand-charcoal/60"><Icon name="ph:x-bold" class="w-5 h-5" /></button>
        </div>

        <input
          v-model="exerciseSearch"
          type="text"
          placeholder="Search exercise (e.g. Bench, Squat, Lat)..."
          class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-brand-accent"
        />

        <!-- Custom Exercise Creator -->
        <div class="flex gap-2">
          <input
            v-model="customExerciseName"
            type="text"
            placeholder="Or type custom exercise name..."
            class="flex-1 bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-xs"
          />
          <button
            @click="addCustomExercise"
            class="bg-brand-earth text-white font-bold text-xs px-3.5 py-2 rounded-xl shrink-0"
          >
            + Custom
          </button>
        </div>

        <div class="overflow-y-auto space-y-1.5 pr-1">
          <button
            v-for="item in filteredCatalog"
            :key="item.id"
            @click="addCatalogExercise(item)"
            class="w-full text-left p-3 rounded-2xl bg-brand-dark hover:bg-brand-accent/10 border border-brand-charcoal/10 flex items-center justify-between transition-colors"
          >
            <div>
              <p class="font-bold text-xs text-brand-charcoal">{{ item.title }}</p>
              <span class="text-[10px] text-brand-muted">{{ item.category }} · {{ item.rest }}s rest</span>
            </div>
            <Icon name="ph:plus-circle-fill" class="w-5 h-5 text-brand-accent shrink-0" />
          </button>
        </div>
      </div>
    </div>

    <!-- FINISH WORKOUT SUMMARY MODAL -->
    <div v-if="showFinishModal" class="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div class="fixed inset-0 bg-black/60 backdrop-blur-sm" @click="showFinishModal = false"></div>
      <div class="relative w-full max-w-md bg-brand-cream rounded-3xl p-5 shadow-2xl z-10 space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <span class="text-[10px] font-bold uppercase text-brand-accent">Finish Session</span>
            <h3 class="font-heading font-black text-xl uppercase text-brand-charcoal">Save & Send to Coach</h3>
          </div>
          <button @click="showFinishModal = false" class="p-1 text-brand-charcoal/60"><Icon name="ph:x-bold" class="w-5 h-5" /></button>
        </div>

        <div class="grid grid-cols-3 gap-2 bg-brand-dark p-3 rounded-2xl text-center text-xs">
          <div><span class="text-[10px] text-brand-muted block">Duration</span><strong class="font-mono">{{ formatDuration(elapsedSeconds) }}</strong></div>
          <div><span class="text-[10px] text-brand-muted block">Volume</span><strong class="font-mono text-brand-accent">{{ liveTotalVolume.toLocaleString() }} kg</strong></div>
          <div><span class="text-[10px] text-brand-muted block">Sets</span><strong class="font-mono">{{ liveCompletedSets }}</strong></div>
        </div>

        <div>
          <div class="flex justify-between text-xs mb-1">
            <label class="font-bold text-brand-charcoal/80">Session Effort (RPE 1–10)</label>
            <span class="font-mono font-bold text-brand-accent">{{ finishRpe }} / 10</span>
          </div>
          <input v-model.number="finishRpe" type="range" min="1" max="10" class="w-full accent-brand-accent" />
        </div>

        <div>
          <label class="block text-[11px] font-bold text-brand-charcoal/80 mb-1">Notes for Coach Yondy (Optional)</label>
          <textarea
            v-model="finishNotes"
            rows="2"
            placeholder="e.g. Felt strong on squats, mild knee tightness on last set..."
            class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl p-2.5 text-xs"
          ></textarea>
        </div>

        <button
          :disabled="savingWorkout"
          @click="finishAndSubmitWorkout"
          class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-heading font-black text-sm uppercase tracking-wider py-3.5 rounded-2xl shadow-md transition-all disabled:opacity-50"
        >
          {{ savingWorkout ? 'Submitting...' : 'Save Workout & Notify Coach' }}
        </button>
      </div>
    </div>
  </div>
</template>

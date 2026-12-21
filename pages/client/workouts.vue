<script setup lang="ts">
import { ref } from 'vue'
import { useEndureStore, type Exercise } from '~/composables/useEndureStore'
import ExerciseCard from '~/components/workout/ExerciseCard.vue'
import VideoPlayerModal from '~/components/workout/VideoPlayerModal.vue'

definePageMeta({
  layout: 'client',
  middleware: ['auth']
})

useHead({
  title: 'Assigned Workouts & Video Hub | EndureFitness PWA',
  meta: [
    { name: 'description', content: 'Coach Yondy assigned workout routines with HD biomechanical video cues and set weight tracking.' }
  ]
})

const store = useEndureStore()

const splits = [
  { id: 'push', title: 'Push Day A', focus: 'Chest, Delts & Triceps', day: 'Monday' },
  { id: 'pull', title: 'Pull Day A', focus: 'Lats, Traps & Biceps', day: 'Wednesday' },
  { id: 'legs', title: 'Lower Body', focus: 'Quads, Glutes & Hamstrings', day: 'Friday' }
]

const activeSplitId = ref('push')
const selectedExerciseForVideo = ref<Exercise | null>(null)

const openVideo = (ex: Exercise) => {
  selectedExerciseForVideo.value = ex
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">Training Routine</span>
      <h2 class="font-heading font-black text-xl uppercase tracking-tight text-brand-charcoal">Assigned Workouts</h2>
      <p class="text-xs text-brand-charcoal/70 mt-0.5">Biomechanical video cues & progressive set tracking</p>
    </div>

    <!-- Empty State for New Real Clients -->
    <div
      v-if="store.exercisesList.value.length === 0"
      class="bg-brand-cream border border-dashed border-brand-charcoal/20 rounded-3xl p-8 text-center space-y-3 shadow-sm"
    >
      <div class="w-14 h-14 rounded-2xl bg-brand-dark text-brand-accent mx-auto flex items-center justify-center">
        <Icon name="ph:barbell-bold" class="w-7 h-7" />
      </div>
      <div>
        <h3 class="font-heading font-black text-lg uppercase text-brand-charcoal">Program Coming Soon</h3>
        <p class="text-xs text-brand-muted mt-1 leading-relaxed">
          Your personalised training split and exercise demo videos will appear here once Coach Yondy finishes reviewing your assessment.
        </p>
      </div>
      <NuxtLink
        to="/client/onboarding"
        class="inline-block bg-brand-earth text-white font-heading font-black text-xs uppercase tracking-wider px-5 py-2.5 rounded-xl hover:bg-brand-accent transition-colors"
      >
        Check Onboarding Status
      </NuxtLink>
    </div>

    <template v-else>
      <!-- Split Day Selector Tabs -->
      <div class="flex gap-2 overflow-x-auto pb-1">
        <button
          v-for="split in splits"
          :key="split.id"
          @click="activeSplitId = split.id"
          class="py-2.5 px-4 rounded-xl text-left border transition-all shrink-0 shadow-sm"
          :class="activeSplitId === split.id 
            ? 'bg-brand-accent text-white border-brand-accent font-bold shadow-[0_4px_15px_rgba(250,129,18,0.35)]' 
            : 'bg-brand-gray border-brand-charcoal/15 text-brand-charcoal hover:border-brand-accent'"
        >
          <p class="text-[10px] uppercase opacity-80 font-semibold">{{ split.day }}</p>
          <p class="font-heading font-black text-xs uppercase mt-0.5">{{ split.title }}</p>
        </button>
      </div>

      <!-- Workout Routine Overview Banner -->
      <div class="bg-brand-gray border border-brand-charcoal/10 rounded-2xl p-4 flex items-center justify-between shadow-sm">
        <div>
          <h3 class="font-heading font-black text-base text-brand-charcoal">
            {{ splits.find(s => s.id === activeSplitId)?.title }}
          </h3>
          <p class="text-xs text-brand-charcoal/70">
            Focus: {{ splits.find(s => s.id === activeSplitId)?.focus }}
          </p>
        </div>

        <span class="bg-brand-accent/15 border border-brand-accent/40 text-brand-accent text-xs font-bold px-3 py-1 rounded-full">
          {{ store.exercisesList.value.length }} Exercises
        </span>
      </div>

      <!-- Exercise Cards List -->
      <div class="space-y-4">
        <ExerciseCard
          v-for="(exercise, index) in store.exercisesList.value"
          :key="exercise.id"
          :exercise="exercise"
          :index="index"
          @playVideo="openVideo"
        />
      </div>
    </template>

    <!-- Video Modal Player -->
    <VideoPlayerModal
      v-if="selectedExerciseForVideo"
      :exercise="selectedExerciseForVideo"
      @close="selectedExerciseForVideo = null"
    />
  </div>
</template>

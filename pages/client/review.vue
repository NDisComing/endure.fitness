<script setup lang="ts">
import { ref } from 'vue'
import { useEndureStore, type CoachingDuration } from '~/composables/useEndureStore'

definePageMeta({
  layout: 'client',
  middleware: ['auth']
})

useHead({
  title: 'Program Review & Renewal | Endure Fitness Online PT'
})

const store = useEndureStore()

const submitted = ref(false)
const form = ref({
  completed_package: (store.activeClient.value?.coaching_duration || '3 Months') as CoachingDuration,
  satisfaction_score: 9,
  met_expectations: 'Exceeded Expectations',
  improvements_noticed: [] as string[],
  liked_most: '',
  could_improve: '',
  next_fitness_goal: 'Continue Fat Loss',
  continue_interest: 'Yes — 3 Months',
  would_recommend: 'Definitely Yes',
  allow_public_testimonial: false
})

const expectationOptions = ['Exceeded Expectations', 'Met Expectations', 'Partially Met', 'Did Not Meet']
const improvementOptions = [
  'Fat Loss',
  'Stronger Lifts',
  'Better Stamina',
  'More Consistent Eating',
  'Better Sleep',
  'Higher Daily Energy',
  'Sustainable Habits',
  'Improved Confidence'
]
const nextGoalOptions = [
  'Continue Fat Loss',
  'Body Recomposition & Strength',
  'Muscle Building',
  'Long-Term Maintenance',
  'Improve Fitness & Stamina'
]
const continueOptions = [
  'Yes — 3 Months',
  'Yes — 6 Months',
  'Yes — 12 Months',
  'Maybe / Need to discuss',
  'No, completing for now'
]
const recommendOptions = ['Definitely Yes', 'Probably Yes', 'Not Sure', 'No']

const toggleImprovement = (item: string) => {
  const idx = form.value.improvements_noticed.indexOf(item)
  if (idx > -1) form.value.improvements_noticed.splice(idx, 1)
  else form.value.improvements_noticed.push(item)
}

const handleSubmit = () => {
  store.submitProgramReview({ ...form.value })
  submitted.value = true
  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="space-y-5 pb-6">
    <!-- Top Bar -->
    <div class="flex items-center justify-between">
      <NuxtLink to="/client/metrics" class="inline-flex items-center gap-1.5 text-xs font-bold text-brand-muted hover:text-brand-charcoal">
        <Icon name="ph:arrow-left-bold" class="w-4 h-4" />
        Back to Progress
      </NuxtLink>
      <span class="text-[10px] font-bold uppercase tracking-widest bg-brand-accent/15 text-brand-accent px-2.5 py-1 rounded-full">
        Form 05 · Program Review
      </span>
    </div>

    <!-- Confirmation Screen -->
    <div v-if="submitted" class="bg-brand-cream border border-brand-charcoal/15 rounded-3xl p-6 text-center space-y-4 shadow-md">
      <div class="w-16 h-16 rounded-2xl bg-emerald-500/15 text-emerald-700 mx-auto flex items-center justify-center">
        <Icon name="ph:confetti-fill" class="w-9 h-9" />
      </div>
      <div>
        <h1 class="font-heading font-black text-2xl text-brand-charcoal uppercase">Thank You for Your Review!</h1>
        <p class="text-xs text-brand-muted mt-1 leading-relaxed">
          Your feedback has been sent to Coach Yondy.
          <template v-if="form.continue_interest.startsWith('Yes')">
            We will reach out shortly to transition you smoothly into your next <strong>{{ form.continue_interest.replace('Yes — ', '') }}</strong> phase!
          </template>
        </p>
      </div>
      <NuxtLink
        to="/client"
        class="inline-block w-full bg-brand-earth text-white font-heading font-black text-xs uppercase tracking-wider py-3.5 rounded-xl hover:bg-brand-accent transition-colors"
      >
        Return to Dashboard
      </NuxtLink>
    </div>

    <!-- Form 05 -->
    <div v-else class="space-y-4">
      <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-4 shadow-sm">
        <h1 class="font-heading font-black text-2xl text-brand-charcoal uppercase leading-tight">
          Client Feedback & Program Review
        </h1>
        <p class="text-xs text-brand-muted mt-0.5">
          Completed at the end of your 3, 6, or 12-month coaching phase to celebrate results and plan what's next.
        </p>
      </div>

      <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-4 shadow-sm">
        <div>
          <label class="field-label">Completed Coaching Package</label>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="pkg in (['3 Months', '6 Months', '12 Months'] as const)"
              :key="pkg"
              type="button"
              @click="form.completed_package = pkg"
              class="py-2 rounded-xl text-xs font-bold border transition-all"
              :class="form.completed_package === pkg ? 'bg-brand-earth text-white border-brand-earth' : 'bg-brand-dark text-brand-charcoal/75 border-brand-charcoal/15'"
            >
              {{ pkg }}
            </button>
          </div>
        </div>

        <div>
          <div class="flex justify-between items-center mb-1">
            <label class="field-label mb-0">Overall Coaching Satisfaction (1–10)</label>
            <span class="font-mono font-bold text-sm text-brand-accent">{{ form.satisfaction_score }} / 10</span>
          </div>
          <input v-model.number="form.satisfaction_score" type="range" min="1" max="10" class="w-full accent-brand-accent" />
        </div>

        <div>
          <label class="field-label">Did the program meet your expectations?</label>
          <select v-model="form.met_expectations" class="field-input">
            <option v-for="o in expectationOptions" :key="o" :value="o">{{ o }}</option>
          </select>
        </div>

        <div>
          <label class="field-label">What improvements have you noticed?</label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="imp in improvementOptions"
              :key="imp"
              type="button"
              @click="toggleImprovement(imp)"
              :class="form.improvements_noticed.includes(imp) ? 'chip-active' : 'chip-idle'"
            >
              {{ imp }}
            </button>
          </div>
        </div>

        <div>
          <label class="field-label">What did you like most about the coaching?</label>
          <textarea v-model="form.liked_most" rows="2" placeholder="e.g. Weekly accountability, sustainable meals, clear workout videos..." class="field-input"></textarea>
        </div>

        <div>
          <label class="field-label">What could we improve?</label>
          <textarea v-model="form.could_improve" rows="2" placeholder="Honest feedback helps us serve you better..." class="field-input"></textarea>
        </div>
      </div>

      <!-- Next Phase & Renewal -->
      <div class="bg-brand-cream border border-brand-charcoal/10 rounded-3xl p-5 space-y-4 shadow-sm">
        <h2 class="font-heading font-bold text-sm uppercase text-brand-charcoal">Next Stage & Renewal</h2>

        <div>
          <label class="field-label">What is your next fitness goal?</label>
          <select v-model="form.next_fitness_goal" class="field-input">
            <option v-for="g in nextGoalOptions" :key="g" :value="g">{{ g }}</option>
          </select>
        </div>

        <div>
          <label class="field-label">Would you like to continue with Endure Fitness?</label>
          <select v-model="form.continue_interest" class="field-input">
            <option v-for="c in continueOptions" :key="c" :value="c">{{ c }}</option>
          </select>
        </div>

        <div>
          <label class="field-label">Would you recommend our coaching service to others?</label>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="r in recommendOptions"
              :key="r"
              type="button"
              @click="form.would_recommend = r"
              class="py-2 rounded-xl text-xs font-bold border transition-all"
              :class="form.would_recommend === r ? 'bg-brand-earth text-white border-brand-earth' : 'bg-brand-dark text-brand-charcoal/75 border-brand-charcoal/15'"
            >
              {{ r }}
            </button>
          </div>
        </div>

        <!-- Separate Optional Testimonial Consent -->
        <label class="flex items-start gap-2.5 p-3 bg-brand-dark border border-brand-charcoal/10 rounded-2xl text-xs text-brand-charcoal cursor-pointer">
          <input v-model="form.allow_public_testimonial" type="checkbox" class="mt-0.5 accent-brand-accent" />
          <span>
            <strong>[Optional]</strong> I give Endure Fitness permission to share my review publicly as a client testimonial. (Completely voluntary.)
          </span>
        </label>
      </div>

      <button
        type="button"
        @click="handleSubmit"
        class="w-full bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-sm uppercase tracking-wider py-4 rounded-2xl shadow-md transition-all"
      >
        Submit Program Review
      </button>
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
.chip-active {
  @apply px-3 py-1.5 rounded-full text-[11px] font-bold bg-brand-accent text-white border border-brand-accent transition-all;
}
.chip-idle {
  @apply px-3 py-1.5 rounded-full text-[11px] font-medium bg-brand-dark text-brand-charcoal/80 border border-brand-charcoal/15 transition-all;
}
</style>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useEndureStore, type CoachingDuration, type ProgramReview } from '~/composables/useEndureStore'

definePageMeta({
  layout: 'coach',
  middleware: ['auth']
})

useHead({
  title: 'Reviews, Testimonials & Renewals | Endure Fitness Coach Hub'
})

const store = useEndureStore()
const toastMsg = ref('')

const avgSatisfaction = computed(() => {
  const list = store.programReviewsList.value
  if (!list.length) return '—'
  const sum = list.reduce((acc, r) => acc + r.satisfaction_score, 0)
  return `${(sum / list.length).toFixed(1)} / 10`
})

const approvedTestimonialsCount = computed(() => {
  return store.programReviewsList.value.filter(r => r.allow_public_testimonial).length
})

const inferRenewalDuration = (continueInterest: string): CoachingDuration => {
  if (continueInterest.includes('12 Months')) return '12 Months'
  if (continueInterest.includes('6 Months')) return '6 Months'
  return '3 Months'
}

const renewClient = (review: ProgramReview) => {
  const nextDur = inferRenewalDuration(review.continue_interest)
  store.processClientRenewal(review.id, nextDur)
  toastMsg.value = `Renewed ${review.client_name} into a fresh ${nextDur} coaching cycle on the Master Dashboard!`
  setTimeout(() => (toastMsg.value = ''), 3500)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <span class="text-xs font-bold text-brand-accent uppercase tracking-widest">Stage 5 · Retention & Social Proof</span>
      <h1 class="font-heading font-black text-2xl sm:text-3xl uppercase tracking-tight text-brand-charcoal">
        Program Reviews, Testimonials & Renewals
      </h1>
    </div>

    <div v-if="toastMsg" class="p-3.5 bg-emerald-500/15 border border-emerald-500 text-emerald-900 rounded-2xl text-xs font-bold flex items-center gap-2">
      <Icon name="ph:check-circle-fill" class="w-4 h-4 text-emerald-600" />
      <span>{{ toastMsg }}</span>
    </div>

    <!-- KPI Strip -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="bg-brand-gray border border-brand-charcoal/10 p-4 rounded-2xl shadow-sm">
        <span class="text-[10px] uppercase font-bold text-brand-charcoal/60 block">Avg Satisfaction</span>
        <p class="font-heading font-black text-2xl text-brand-accent mt-0.5">{{ avgSatisfaction }}</p>
      </div>
      <div class="bg-brand-gray border border-brand-charcoal/10 p-4 rounded-2xl shadow-sm">
        <span class="text-[10px] uppercase font-bold text-brand-charcoal/60 block">Pending Renewals</span>
        <p class="font-heading font-black text-2xl text-brand-charcoal mt-0.5">{{ store.pendingRenewalsCount.value }}</p>
      </div>
      <div class="bg-brand-gray border border-brand-charcoal/10 p-4 rounded-2xl shadow-sm">
        <span class="text-[10px] uppercase font-bold text-brand-charcoal/60 block">Approved Testimonials</span>
        <p class="font-heading font-black text-2xl text-emerald-700 mt-0.5">{{ approvedTestimonialsCount }}</p>
      </div>
    </div>

    <!-- Reviews List -->
    <div class="space-y-4">
      <div v-if="store.programReviewsList.value.length === 0" class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-10 text-center text-xs text-brand-muted">
        No end-of-program reviews submitted yet.
      </div>

      <div
        v-for="rev in store.programReviewsList.value"
        :key="rev.id"
        class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-5 shadow-sm space-y-4"
      >
        <div class="flex flex-wrap items-start justify-between gap-3 border-b border-brand-charcoal/10 pb-3">
          <div>
            <div class="flex items-center gap-2">
              <span v-if="rev.client_code" class="font-mono text-[10px] font-bold bg-brand-earth text-white px-1.5 py-0.5 rounded">
                {{ rev.client_code }}
              </span>
              <h3 class="font-heading font-black text-lg text-brand-charcoal">{{ rev.client_name }}</h3>
              <span class="text-xs font-mono font-bold text-brand-accent">{{ rev.satisfaction_score }}/10</span>
            </div>
            <p class="text-[11px] text-brand-muted mt-0.5">
              Completed: <strong>{{ rev.completed_package }}</strong> · {{ rev.met_expectations }} · Recommend: <strong>{{ rev.would_recommend }}</strong>
            </p>
          </div>

          <div class="flex items-center gap-2">
            <span
              class="text-[10px] font-bold px-2.5 py-1 rounded-full border"
              :class="rev.allow_public_testimonial ? 'bg-emerald-500/15 text-emerald-800 border-emerald-400' : 'bg-brand-dark text-brand-muted border-brand-charcoal/15'"
            >
              {{ rev.allow_public_testimonial ? 'Public Testimonial Approved' : 'Private Feedback Only' }}
            </span>
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <span
            v-for="imp in rev.improvements_noticed"
            :key="imp"
            class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-brand-accent/10 text-brand-accent"
          >
            {{ imp }}
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="bg-brand-dark p-3 rounded-2xl">
            <strong class="text-[10px] uppercase text-brand-muted block mb-0.5">What They Liked Most</strong>
            <p class="text-brand-charcoal">{{ rev.liked_most || '—' }}</p>
          </div>
          <div class="bg-brand-dark p-3 rounded-2xl">
            <strong class="text-[10px] uppercase text-brand-muted block mb-0.5">What We Can Improve</strong>
            <p class="text-brand-charcoal">{{ rev.could_improve || '—' }}</p>
          </div>
        </div>

        <!-- Renewal Action Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-brand-charcoal/10 text-xs">
          <div>
            <span class="text-brand-muted">Next Goal:</span> <strong class="text-brand-charcoal">{{ rev.next_fitness_goal }}</strong>
            <span class="mx-2 text-brand-charcoal/30">|</span>
            <span class="text-brand-muted">Renewal Interest:</span> <strong class="text-brand-accent">{{ rev.continue_interest }}</strong>
          </div>

          <button
            v-if="rev.continue_interest.startsWith('Yes') && !rev.renewal_processed"
            @click="renewClient(rev)"
            class="bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-xs uppercase tracking-wider px-4 py-2 rounded-xl shadow-sm transition-all"
          >
            1-Click Renew ({{ inferRenewalDuration(rev.continue_interest) }})
          </button>
          <span
            v-else-if="rev.renewal_processed"
            class="text-[11px] font-bold text-emerald-700 inline-flex items-center gap-1"
          >
            <Icon name="ph:check-circle-fill" class="w-4 h-4" />
            Renewed on Master Dashboard
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

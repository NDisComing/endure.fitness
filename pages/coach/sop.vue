<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'

definePageMeta({
  layout: 'coach',
  middleware: ['auth']
})

useHead({
  title: 'Operations SOP & Launch QA | Endure Fitness Coach Hub'
})

const QA_STORAGE_KEY = 'endure_stage6_qa_checklist_v1'

interface QaItem {
  id: string
  category: 'Mobile PWA' | 'Forms & Logic' | 'Privacy & PDPA' | 'Go-Live'
  label: string
  done: boolean
}

const defaultChecklist: QaItem[] = [
  { id: 'qa-1', category: 'Mobile PWA', label: 'Deploy site over HTTPS (Vercel / Cloudflare Pages) so PWA service worker activates', done: false },
  { id: 'qa-2', category: 'Mobile PWA', label: 'Test iPhone Safari → Share → "Add to Home Screen" and confirm full-screen standalone mode', done: false },
  { id: 'qa-3', category: 'Mobile PWA', label: 'Test Android Chrome → Install banner → confirm EndurePT icon launches /client cleanly', done: false },
  { id: 'qa-4', category: 'Forms & Logic', label: 'Run 1 full sample client through Form 01 + Form 02 (/client/onboarding) on a mobile phone', done: false },
  { id: 'qa-5', category: 'Forms & Logic', label: 'Test PAR-Q+ "Yes" answer triggers required details box + "Review Required" badge on Master Dashboard', done: false },
  { id: 'qa-6', category: 'Forms & Logic', label: 'Submit a sample Weekly Check-in (/client/checkin) and send 4-step Coach Feedback (/coach/checkins)', done: false },
  { id: 'qa-7', category: 'Forms & Logic', label: 'Submit Form 04 (/client/metrics) and publish a Monthly Progress Report (/coach/reports) + test Save PDF', done: false },
  { id: 'qa-8', category: 'Forms & Logic', label: 'Submit Form 05 (/client/review) and test 1-Click Renewal (/coach/reviews)', done: false },
  { id: 'qa-9', category: 'Privacy & PDPA', label: 'Apply supabase/schema.sql in Supabase SQL Editor and confirm RLS is enabled on all tables', done: false },
  { id: 'qa-10', category: 'Privacy & PDPA', label: 'Verify marketing before/after photo & testimonial consents are unchecked (optional) by default', done: false },
  { id: 'qa-11', category: 'Go-Live', label: 'Confirm staff knows never to mark a client Health Cleared — Coach Yondy reviews all health flags', done: false }
]

const checklist = ref<QaItem[]>(JSON.parse(JSON.stringify(defaultChecklist)))

onMounted(() => {
  try {
    const saved = localStorage.getItem(QA_STORAGE_KEY)
    if (saved) {
      const parsed: Record<string, boolean> = JSON.parse(saved)
      checklist.value.forEach(item => {
        if (typeof parsed[item.id] === 'boolean') item.done = parsed[item.id]
      })
    }
  } catch {
    // ignore
  }
})

watch(checklist, (items) => {
  if (typeof window !== 'undefined') {
    const map: Record<string, boolean> = {}
    items.forEach(i => (map[i.id] = i.done))
    localStorage.setItem(QA_STORAGE_KEY, JSON.stringify(map))
  }
}, { deep: true })

const completedCount = computed(() => checklist.value.filter(i => i.done).length)
const qaPercent = computed(() => Math.round((completedCount.value / checklist.value.length) * 100))

const clientJourney = [
  { step: '01', title: 'Enquiry & Registration', owner: 'Staff', desc: 'Share 3/6/12-month packages, confirm payment, create Client ID (EF-00X) on Master Dashboard.', link: '/coach' },
  { step: '02', title: 'Initial Assessment & PAR-Q+', owner: 'Client', desc: 'Client completes Form 01 (6 sections) + Form 02 (PAR-Q+ & PDPA consents) on mobile PWA.', link: '/client/onboarding' },
  { step: '03', title: 'Coach Consultation (30–45m)', owner: 'Coach', desc: 'Coach reviews health flags, aligns expectations, and sets Health Status to Cleared.', link: '/coach' },
  { step: '04', title: 'Baseline Data', owner: 'Client', desc: 'Record starting weight, waist/hip/chest/thigh/arm measurements & optional private photos.', link: '/client/metrics' },
  { step: '05', title: 'Personalised Program Design', owner: 'Coach', desc: 'Set Calories, Protein/Carbs/Fat, Daily Steps, Training Split & 3/6/12-month phase roadmap.', link: '/coach' },
  { step: '06', title: 'Program Delivery', owner: 'Coach', desc: 'Client accesses workouts, demo videos, AI meal scanner & macro targets from Home Screen app.', link: '/client' },
  { step: '07', title: 'Weekly Coaching Loop', owner: 'Client + Coach', desc: 'Every Sunday: Client submits Form 03 → Coach completes 4-step review & sends feedback.', link: '/coach/checkins' },
  { step: '08', title: 'Monthly Progress Review', owner: 'Client + Coach', desc: 'Every 4 weeks: Client submits Form 04 → Coach publishes branded Monthly Progress Report.', link: '/coach/reports' },
  { step: '09', title: 'Completion & Renewal', owner: 'Client + Coach', desc: 'Week 12/24/52: Client submits Form 05 → Coach captures testimonial & runs 1-Click Renewal.', link: '/coach/reviews' }
]
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <span class="text-xs font-bold text-brand-accent uppercase tracking-widest">Stage 6 · Operations & Launch Readiness</span>
      <h1 class="font-heading font-black text-2xl sm:text-3xl uppercase tracking-tight text-brand-charcoal">
        Online PT SOP, PDPA & Launch QA
      </h1>
    </div>

    <!-- Role Split + PDPA Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- Staff vs Coach Role Split -->
      <div class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-5 shadow-sm space-y-3">
        <h2 class="font-heading font-black text-base uppercase text-brand-charcoal flex items-center gap-2">
          <Icon name="ph:users-four-fill" class="w-5 h-5 text-brand-accent" />
          <span>Staff vs. Coach Responsibilities</span>
        </h2>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="bg-brand-dark p-3.5 rounded-2xl border border-brand-charcoal/10 space-y-1.5">
            <span class="text-[10px] font-bold uppercase text-brand-accent block">Admin / Staff</span>
            <ul class="space-y-1 text-brand-charcoal/85 list-disc pl-4">
              <li>Answer enquiries & explain 3/6/12m packages</li>
              <li>Create Client ID (`EF-00X`) & track payments</li>
              <li>Send `/client/onboarding` & PWA install guide</li>
              <li>Send Sunday Weekly Check-in reminders</li>
              <li>Update non-medical tracker statuses</li>
            </ul>
          </div>

          <div class="bg-brand-dark p-3.5 rounded-2xl border border-brand-charcoal/10 space-y-1.5">
            <span class="text-[10px] font-bold uppercase text-brand-earth block">Coach Yondy (PT)</span>
            <ul class="space-y-1 text-brand-charcoal/85 list-disc pl-4">
              <li>Review PAR-Q+ & health flags (sole clearance)</li>
              <li>Run 30–45 min onboarding consultation</li>
              <li>Set Calories, Macros, Steps & Training Split</li>
              <li>Complete weekly 4-step check-in feedback</li>
              <li>Publish 4-week Monthly Progress Reports</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Malaysia PDPA & Clinical Boundaries -->
      <div class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-5 shadow-sm space-y-3">
        <h2 class="font-heading font-black text-base uppercase text-brand-charcoal flex items-center gap-2">
          <Icon name="ph:shield-check-fill" class="w-5 h-5 text-emerald-700" />
          <span>Malaysia PDPA & Clinical Safety Rules</span>
        </h2>

        <ul class="space-y-2 text-xs text-brand-charcoal/85">
          <li class="flex items-start gap-2 bg-brand-dark p-2.5 rounded-xl">
            <Icon name="ph:lock-key-fill" class="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
            <span><strong>Restricted Health Access:</strong> Medical history, PAR-Q+ answers, and private progress photos are accessible only to the client and their assigned coach (enforced via Supabase RLS).</span>
          </li>
          <li class="flex items-start gap-2 bg-brand-dark p-2.5 rounded-xl">
            <Icon name="ph:check-square-offset-fill" class="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
            <span><strong>Separate Optional Marketing Consent:</strong> Before/after photos and public testimonials are strictly voluntary — never required to purchase Online PT.</span>
          </li>
          <li class="flex items-start gap-2 bg-brand-dark p-2.5 rounded-xl">
            <Icon name="ph:first-aid-fill" class="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span><strong>Medical Referral Boundary:</strong> Clients with heart conditions, uncontrolled diabetes, kidney disease, or eating disorders must be referred to a doctor or registered dietitian before training.</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- 9-Step Client Journey -->
    <div class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-5 shadow-sm space-y-4">
      <div>
        <h2 class="font-heading font-black text-base uppercase text-brand-charcoal">Endure Fitness — 9-Step Client Journey</h2>
        <p class="text-xs text-brand-muted">Click any stage to jump directly to that screen in the portal.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <NuxtLink
          v-for="item in clientJourney"
          :key="item.step"
          :to="item.link"
          class="bg-brand-dark hover:border-brand-accent border border-brand-charcoal/10 rounded-2xl p-3.5 transition-all space-y-1.5 group"
        >
          <div class="flex items-center justify-between">
            <span class="font-mono text-[10px] font-bold bg-brand-earth text-white px-2 py-0.5 rounded">{{ item.step }}</span>
            <span class="text-[10px] font-bold text-brand-accent uppercase">{{ item.owner }}</span>
          </div>
          <h3 class="font-heading font-bold text-sm text-brand-charcoal group-hover:text-brand-accent transition-colors">
            {{ item.title }}
          </h3>
          <p class="text-[11px] text-brand-muted leading-snug">{{ item.desc }}</p>
        </NuxtLink>
      </div>
    </div>

    <!-- Interactive Pre-Launch QA Checklist -->
    <div class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-5 shadow-sm space-y-4">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h2 class="font-heading font-black text-base uppercase text-brand-charcoal">Pre-Launch QA Checklist</h2>
          <p class="text-xs text-brand-muted">Tick off each item before inviting your first paying Online PT clients.</p>
        </div>
        <div class="text-right">
          <span class="font-mono font-bold text-sm text-brand-accent">{{ completedCount }} / {{ checklist.length }}</span>
          <span class="block text-[10px] text-brand-muted">{{ qaPercent }}% Ready</span>
        </div>
      </div>

      <div class="w-full h-2 bg-brand-charcoal/10 rounded-full overflow-hidden">
        <div class="h-full bg-emerald-600 rounded-full transition-all duration-300" :style="{ width: `${qaPercent}%` }"></div>
      </div>

      <div class="space-y-2">
        <label
          v-for="item in checklist"
          :key="item.id"
          class="flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-all text-xs"
          :class="item.done ? 'bg-emerald-50/60 border-emerald-300 text-brand-charcoal/70 line-through' : 'bg-brand-dark border-brand-charcoal/10 text-brand-charcoal'"
        >
          <input v-model="item.done" type="checkbox" class="mt-0.5 accent-emerald-600" />
          <div class="flex-1">
            <span class="text-[10px] font-bold uppercase tracking-wider text-brand-accent mr-2 no-underline inline-block">{{ item.category }}</span>
            <span>{{ item.label }}</span>
          </div>
        </label>
      </div>
    </div>
  </div>
</template>

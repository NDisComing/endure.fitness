<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  useEndureStore,
  PROGRAM_TEMPLATES,
  type Profile,
  type HealthClearanceStatus,
  type CoachingDuration,
  type ClientLifecycleStatus,
  type PaymentStatus
} from '~/composables/useEndureStore'

definePageMeta({
  layout: 'coach',
  middleware: ['auth']
})

useHead({
  title: 'Master Client Dashboard | Endure Fitness Online PT',
  meta: [
    { name: 'description', content: 'Master Online PT client dashboard with packages, phases, health clearance, daily targets, check-ins, and payments.' }
  ]
})

const store = useEndureStore()

const searchQuery = ref('')
const selectedPackageFilter = ref('all')
const selectedStatusFilter = ref('all')

const editingClient = ref<Profile | null>(null)
const editSuccessMsg = ref('')

// Stage 1: Coach Intake & Health Clearance Modal
const reviewingClient = ref<Profile | null>(null)
const reviewNotes = ref('')
const reviewSavedMsg = ref('')

// Stage 2: Add New Client Modal
const showAddClientModal = ref(false)
const newClientForm = ref({
  full_name: '',
  phone_number: '+60 ',
  coaching_duration: '3 Months' as CoachingDuration,
  program_start_date: new Date().toISOString().split('T')[0],
  payment_status: 'Paid' as PaymentStatus,
  target_calories: 2000,
  target_protein: 140,
  target_carbs: 200,
  target_fat: 60,
  target_daily_steps: 8000,
  weekly_training_schedule: '3 Days — Full Body',
  injuries_notes: ''
})

const trainingSplitOptions = [
  '2 Days — Full Body A/B',
  '3 Days — Full Body',
  '4 Days — Upper / Lower',
  '5 Days — Individualised',
  '6 Days — Individualised'
]

const filteredClients = computed(() => {
  return store.clientsList.value.filter(c => {
    const q = searchQuery.value.toLowerCase()
    const matchesSearch =
      c.full_name.toLowerCase().includes(q) ||
      (c.client_code || '').toLowerCase().includes(q) ||
      (c.phone_number || '').toLowerCase().includes(q)
    const matchesPkg =
      selectedPackageFilter.value === 'all' || c.coaching_duration === selectedPackageFilter.value
    const matchesStatus =
      selectedStatusFilter.value === 'all' || (c.client_status || 'Active') === selectedStatusFilter.value
    return matchesSearch && matchesPkg && matchesStatus
  })
})

const kpiStats = computed(() => {
  const list = store.clientsList.value
  return {
    active: list.filter(c => (c.client_status || 'Active') === 'Active').length,
    pendingCheckins: list.filter(c => (c.client_status || 'Active') === 'Active' && c.weekly_checkin_status !== 'Completed').length,
    healthReviewNeeded: list.filter(c => c.health_status === 'review_required' || c.health_status === 'pending').length,
    outstandingPayments: list.filter(c => c.payment_status === 'Outstanding').length
  }
})

const openTargetEditor = (client: Profile) => {
  editingClient.value = JSON.parse(JSON.stringify(client))
  editSuccessMsg.value = ''
}

const handleEditingDurationOrStartChange = () => {
  if (!editingClient.value) return
  if (editingClient.value.program_start_date && editingClient.value.coaching_duration) {
    editingClient.value.program_end_date = store.calculateProgramEndDate(
      editingClient.value.program_start_date,
      editingClient.value.coaching_duration
    )
  }
}

const saveTargets = () => {
  if (!editingClient.value) return
  store.updateClientTargets(editingClient.value.id, {
    coaching_duration: editingClient.value.coaching_duration,
    program_start_date: editingClient.value.program_start_date,
    program_end_date: editingClient.value.program_end_date,
    client_status: editingClient.value.client_status,
    payment_status: editingClient.value.payment_status,
    target_calories: editingClient.value.target_calories,
    target_protein: editingClient.value.target_protein,
    target_carbs: editingClient.value.target_carbs,
    target_fat: editingClient.value.target_fat,
    target_daily_steps: editingClient.value.target_daily_steps,
    weekly_training_schedule: editingClient.value.weekly_training_schedule,
    injuries_notes: editingClient.value.injuries_notes
  })
  editSuccessMsg.value = `Updated program & targets for ${editingClient.value.full_name}`
  setTimeout(() => {
    editSuccessMsg.value = ''
    editingClient.value = null
  }, 1200)
}

const createClient = () => {
  if (!newClientForm.value.full_name.trim()) return
  store.addNewClient({ ...newClientForm.value })
  showAddClientModal.value = false
  newClientForm.value.full_name = ''
  newClientForm.value.phone_number = '+60 '
  newClientForm.value.injuries_notes = ''
}

const toggleWeeklyCheckin = (client: Profile) => {
  const next = client.weekly_checkin_status === 'Completed' ? 'Pending' : 'Completed'
  store.updateClientTargets(client.id, { weekly_checkin_status: next })
}

const toggleMonthlyReview = (client: Profile) => {
  const next = client.monthly_review_status === 'Completed' ? 'Pending' : 'Completed'
  store.updateClientTargets(client.id, { monthly_review_status: next })
}

const openIntakeReview = (client: Profile) => {
  reviewingClient.value = client
  reviewNotes.value = store.healthScreeningsMap.value[client.id]?.coach_review_notes || ''
  reviewSavedMsg.value = ''
}

const setHealthStatus = (status: HealthClearanceStatus) => {
  if (!reviewingClient.value) return
  store.updateClientHealthStatus(reviewingClient.value.id, status, reviewNotes.value)
  reviewSavedMsg.value = `Health status updated to "${status.replace('_', ' ')}"`
  setTimeout(() => {
    reviewSavedMsg.value = ''
  }, 2000)
}

const healthBadgeClass = (status?: HealthClearanceStatus) => {
  if (status === 'cleared') return 'bg-emerald-500/15 text-emerald-800 border-emerald-500/30'
  if (status === 'review_required') return 'bg-amber-500/15 text-amber-800 border-amber-500/40'
  if (status === 'pending') return 'bg-sky-500/15 text-sky-800 border-sky-500/30'
  return 'bg-brand-charcoal/5 text-brand-charcoal/60 border-brand-charcoal/15'
}

const healthBadgeLabel = (status?: HealthClearanceStatus) => {
  if (status === 'cleared') return 'Cleared'
  if (status === 'review_required') return 'Review Required'
  if (status === 'pending') return 'Pending Review'
  return 'Not Submitted'
}

const editingProgramTemplate = computed(() => {
  const dur: CoachingDuration = editingClient.value?.coaching_duration || '3 Months'
  return PROGRAM_TEMPLATES[dur]
})
</script>

<template>
  <div class="space-y-6">
    <!-- Top Master Dashboard Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold text-brand-accent uppercase tracking-widest">Endure Fitness · Online PT Master System</span>
        <h1 class="font-heading font-black text-2xl sm:text-3xl uppercase tracking-tight text-brand-charcoal">
          Master Client Dashboard
        </h1>
      </div>

      <button
        @click="showAddClientModal = true"
        class="bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition-all shadow-md inline-flex items-center justify-center gap-2 self-start sm:self-auto"
      >
        <Icon name="ph:user-plus-bold" class="w-4 h-4" />
        <span>Add Online PT Client</span>
      </button>
    </div>

    <!-- KPI Summary Strip -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div class="bg-brand-gray border border-brand-charcoal/10 p-4 rounded-2xl shadow-sm">
        <span class="text-[10px] uppercase font-bold text-brand-charcoal/60 block">Active Clients</span>
        <p class="font-heading font-black text-2xl text-brand-charcoal mt-0.5">{{ kpiStats.active }}</p>
        <span class="text-[11px] text-brand-muted">of {{ store.clientsList.value.length }} total</span>
      </div>

      <div class="bg-brand-gray border border-brand-charcoal/10 p-4 rounded-2xl shadow-sm">
        <span class="text-[10px] uppercase font-bold text-brand-charcoal/60 block">Pending Check-ins</span>
        <p class="font-heading font-black text-2xl text-brand-accent mt-0.5">{{ kpiStats.pendingCheckins }}</p>
        <span class="text-[11px] text-brand-muted">this week</span>
      </div>

      <div class="bg-brand-gray border border-amber-300/60 p-4 rounded-2xl shadow-sm">
        <span class="text-[10px] uppercase font-bold text-amber-800 block">Health Reviews</span>
        <p class="font-heading font-black text-2xl text-amber-700 mt-0.5">{{ kpiStats.healthReviewNeeded }}</p>
        <span class="text-[11px] text-brand-muted">pending coach clearance</span>
      </div>

      <div class="bg-brand-gray border border-brand-charcoal/10 p-4 rounded-2xl shadow-sm">
        <span class="text-[10px] uppercase font-bold text-brand-charcoal/60 block">Outstanding Payment</span>
        <p class="font-heading font-black text-2xl mt-0.5" :class="kpiStats.outstandingPayments > 0 ? 'text-red-600' : 'text-emerald-700'">
          {{ kpiStats.outstandingPayments }}
        </p>
        <span class="text-[11px] text-brand-muted">clients to follow up</span>
      </div>
    </div>

    <!-- Filter & Search Bar -->
    <div class="bg-brand-gray border border-brand-charcoal/10 rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-center justify-between shadow-sm">
      <div class="relative w-full md:w-80">
        <Icon name="ph:magnifying-glass-bold" class="w-4 h-4 text-brand-charcoal/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Search Client ID (EF-001), name, or phone..."
          class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl pl-9 pr-4 py-2 text-xs text-brand-charcoal placeholder-brand-charcoal/50 focus:outline-none focus:border-brand-accent shadow-sm"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2 w-full md:w-auto">
        <select 
          v-model="selectedPackageFilter"
          class="bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-xs text-brand-charcoal focus:outline-none focus:border-brand-accent shadow-sm"
        >
          <option value="all">All Packages</option>
          <option value="3 Months">3 Months (12 Wks)</option>
          <option value="6 Months">6 Months (24 Wks)</option>
          <option value="12 Months">12 Months (52 Wks)</option>
        </select>

        <select 
          v-model="selectedStatusFilter"
          class="bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-xs text-brand-charcoal focus:outline-none focus:border-brand-accent shadow-sm"
        >
          <option value="all">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Paused">Paused</option>
          <option value="Completed">Completed</option>
        </select>
      </div>
    </div>

    <!-- Master Client Roster Table -->
    <div class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl overflow-hidden shadow-md">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-brand-sand/70 text-brand-charcoal/70 uppercase font-bold text-[10px] border-b border-brand-charcoal/10 tracking-wider">
            <tr>
              <th class="py-3.5 px-5">Client ID & Profile</th>
              <th class="py-3.5 px-4">Package & Current Phase</th>
              <th class="py-3.5 px-4">Health Status</th>
              <th class="py-3.5 px-4">Daily Targets & Split</th>
              <th class="py-3.5 px-4">Check-in / Review</th>
              <th class="py-3.5 px-4">Payment / Status</th>
              <th class="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-brand-charcoal/10">
            <tr 
              v-for="client in filteredClients" 
              :key="client.id"
              class="hover:bg-brand-dark/40 transition-colors"
            >
              <!-- Profile & Client ID -->
              <td class="py-4 px-5">
                <div class="flex items-center gap-3">
                  <img 
                    :src="client.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80'" 
                    :alt="client.full_name"
                    class="w-10 h-10 rounded-xl object-cover border border-brand-accent shrink-0"
                  />
                  <div>
                    <div class="flex items-center gap-1.5">
                      <span class="font-mono text-[10px] font-bold bg-brand-earth text-white px-1.5 py-0.5 rounded">
                        {{ client.client_code || 'EF-NEW' }}
                      </span>
                      <p class="font-heading font-bold text-sm text-brand-charcoal">{{ client.full_name }}</p>
                    </div>
                    <p class="text-[11px] text-brand-charcoal/60 font-mono mt-0.5">{{ client.phone_number }}</p>
                  </div>
                </div>
              </td>

              <!-- Package & Phase Progress -->
              <td class="py-4 px-4">
                <div class="space-y-1 min-w-[160px]">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-bold text-brand-charcoal">{{ client.coaching_duration || '3 Months' }}</span>
                    <span class="font-mono text-[10px] font-bold text-brand-accent">
                      Wk {{ store.getClientProgramProgress(client).currentWeek }}/{{ store.getClientProgramProgress(client).totalWeeks }}
                    </span>
                  </div>
                  <p class="text-[11px] text-brand-muted truncate max-w-[180px]">
                    {{ store.getClientProgramProgress(client).activePhase.title }}
                  </p>
                  <div class="w-full h-1.5 bg-brand-charcoal/10 rounded-full overflow-hidden">
                    <div
                      class="h-full bg-brand-accent rounded-full"
                      :style="{ width: `${store.getClientProgramProgress(client).percentComplete}%` }"
                    ></div>
                  </div>
                  <p v-if="client.program_start_date" class="text-[10px] font-mono text-brand-charcoal/50">
                    {{ client.program_start_date }} → {{ client.program_end_date || '—' }}
                  </p>
                </div>
              </td>

              <!-- Health Status -->
              <td class="py-4 px-4">
                <span
                  class="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold border whitespace-nowrap"
                  :class="healthBadgeClass(client.health_status)"
                >
                  {{ healthBadgeLabel(client.health_status) }}
                </span>
              </td>

              <!-- Daily Targets & Split -->
              <td class="py-4 px-4 font-mono text-[11px] min-w-[175px]">
                <span class="text-brand-accent font-bold">{{ client.target_calories }} kcal</span>
                <span class="text-brand-charcoal/65 block text-[10px]">
                  P:{{ client.target_protein }}g · C:{{ client.target_carbs }}g · F:{{ client.target_fat }}g
                </span>
                <span class="text-brand-charcoal/80 block text-[10px] mt-1 font-sans">
                  <strong>{{ (client.target_daily_steps || 8000).toLocaleString() }}</strong> steps/day · {{ client.weekly_training_schedule || '3 Days — Full Body' }}
                </span>
              </td>

              <!-- Weekly Check-in & Monthly Review Toggles -->
              <td class="py-4 px-4">
                <div class="flex flex-col gap-1.5">
                  <button
                    @click="toggleWeeklyCheckin(client)"
                    class="text-[10px] font-bold px-2 py-1 rounded-lg border text-left transition-all whitespace-nowrap"
                    :class="client.weekly_checkin_status === 'Completed'
                      ? 'bg-emerald-500/15 text-emerald-800 border-emerald-500/30'
                      : 'bg-brand-dark text-brand-charcoal/70 border-brand-charcoal/15 hover:border-brand-accent'"
                    title="Click to toggle weekly check-in status"
                  >
                    Wk Check-in: {{ client.weekly_checkin_status || 'Pending' }}
                  </button>
                  <button
                    @click="toggleMonthlyReview(client)"
                    class="text-[10px] font-bold px-2 py-1 rounded-lg border text-left transition-all whitespace-nowrap"
                    :class="client.monthly_review_status === 'Completed'
                      ? 'bg-emerald-500/15 text-emerald-800 border-emerald-500/30'
                      : 'bg-brand-dark text-brand-charcoal/70 border-brand-charcoal/15 hover:border-brand-accent'"
                    title="Click to toggle monthly review status"
                  >
                    Monthly: {{ client.monthly_review_status || 'Pending' }}
                  </button>
                </div>
              </td>

              <!-- Payment & Client Status -->
              <td class="py-4 px-4">
                <div class="flex flex-col gap-1">
                  <span
                    class="inline-flex w-fit px-2 py-0.5 rounded text-[10px] font-bold border"
                    :class="client.payment_status === 'Outstanding'
                      ? 'bg-red-500/15 text-red-700 border-red-400'
                      : 'bg-emerald-500/15 text-emerald-800 border-emerald-400/50'"
                  >
                    {{ client.payment_status || 'Paid' }}
                  </span>
                  <span class="text-[11px] font-bold text-brand-charcoal/80">
                    {{ client.client_status || 'Active' }}
                  </span>
                </div>
              </td>

              <!-- Actions -->
              <td class="py-4 px-5 text-right">
                <div class="inline-flex items-center gap-2">
                  <button
                    @click="openIntakeReview(client)"
                    class="bg-brand-cream hover:bg-brand-earth hover:text-white border border-brand-charcoal/15 text-brand-charcoal font-bold text-xs px-3 py-1.5 rounded-lg transition-all shadow-sm whitespace-nowrap"
                  >
                    Intake & PAR-Q+
                  </button>
                  <button 
                    @click="openTargetEditor(client)"
                    class="bg-brand-dark hover:bg-brand-accent hover:text-white border border-brand-charcoal/15 text-brand-charcoal font-bold text-xs px-3.5 py-1.5 rounded-lg transition-all shadow-sm whitespace-nowrap"
                  >
                    Program & Targets
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add New Client Modal -->
    <div v-if="showAddClientModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="fixed inset-0 bg-black/60 backdrop-blur-sm" @click="showAddClientModal = false"></div>
      <div class="relative w-full max-w-lg max-h-[88vh] overflow-y-auto bg-brand-gray border border-brand-charcoal/15 rounded-3xl p-6 shadow-2xl z-10 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-brand-charcoal/10">
          <div>
            <span class="text-xs font-bold text-brand-accent uppercase">New Registration</span>
            <h3 class="font-heading font-black text-xl text-brand-charcoal">Add Online PT Client</h3>
          </div>
          <button @click="showAddClientModal = false" class="text-brand-charcoal/60 hover:text-brand-charcoal">
            <Icon name="ph:x-bold" class="w-5 h-5" />
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="sm:col-span-2">
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Client Full Name *</label>
            <input v-model="newClientForm.full_name" type="text" placeholder="e.g. Jason Lim" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-brand-charcoal" />
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">WhatsApp / Phone</label>
            <input v-model="newClientForm.phone_number" type="tel" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-brand-charcoal" />
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Package Duration</label>
            <select v-model="newClientForm.coaching_duration" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-brand-charcoal">
              <option value="3 Months">3 Months (12 Weeks)</option>
              <option value="6 Months">6 Months (24 Weeks)</option>
              <option value="12 Months">12 Months (52 Weeks)</option>
            </select>
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Start Date</label>
            <input v-model="newClientForm.program_start_date" type="date" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-brand-charcoal" />
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Payment Status</label>
            <select v-model="newClientForm.payment_status" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-brand-charcoal">
              <option value="Paid">Paid</option>
              <option value="Outstanding">Outstanding</option>
            </select>
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Daily Calories (kcal)</label>
            <input v-model.number="newClientForm.target_calories" type="number" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 font-mono text-brand-charcoal" />
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Daily Steps Target</label>
            <input v-model.number="newClientForm.target_daily_steps" type="number" step="500" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 font-mono text-brand-charcoal" />
          </div>
          <div class="sm:col-span-2">
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Weekly Training Split</label>
            <select v-model="newClientForm.weekly_training_schedule" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-brand-charcoal">
              <option v-for="split in trainingSplitOptions" :key="split" :value="split">{{ split }}</option>
            </select>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button @click="showAddClientModal = false" class="px-4 py-2 rounded-xl text-xs font-bold text-brand-charcoal/70">Cancel</button>
          <button
            @click="createClient"
            class="bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-xs uppercase tracking-wider px-5 py-2.5 rounded-xl shadow-sm"
          >
            Create Client Profile
          </button>
        </div>
      </div>
    </div>

    <!-- Program & Targets Editor Modal (with 3/6/12-Month Phase Roadmap) -->
    <div v-if="editingClient" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="fixed inset-0 bg-black/60 backdrop-blur-sm" @click="editingClient = null"></div>

      <div class="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-brand-gray border border-brand-charcoal/15 rounded-3xl p-6 shadow-2xl z-10 space-y-5">
        <div class="flex items-center justify-between pb-3 border-b border-brand-charcoal/10">
          <div>
            <span class="text-xs font-bold text-brand-accent uppercase">{{ editingClient.client_code || 'Client' }} · Program & Daily Targets</span>
            <h3 class="font-heading font-black text-xl text-brand-charcoal">
              {{ editingClient.full_name }}
            </h3>
          </div>
          <button @click="editingClient = null" class="text-brand-charcoal/60 hover:text-brand-charcoal">
            <Icon name="ph:x-bold" class="w-5 h-5" />
          </button>
        </div>

        <div v-if="editSuccessMsg" class="p-3 bg-brand-accent/15 border border-brand-accent text-brand-accent font-bold text-xs rounded-xl flex items-center gap-2">
          <Icon name="ph:check-circle-bold" class="w-4 h-4" />
          <span>{{ editSuccessMsg }}</span>
        </div>

        <!-- Package, Dates & Status -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Package</label>
            <select
              v-model="editingClient.coaching_duration"
              @change="handleEditingDurationOrStartChange"
              class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-2.5 py-2 text-xs text-brand-charcoal"
            >
              <option value="3 Months">3 Months</option>
              <option value="6 Months">6 Months</option>
              <option value="12 Months">12 Months</option>
            </select>
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Start Date</label>
            <input
              v-model="editingClient.program_start_date"
              @change="handleEditingDurationOrStartChange"
              type="date"
              class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-2.5 py-2 text-xs text-brand-charcoal"
            />
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Client Status</label>
            <select v-model="editingClient.client_status" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-2.5 py-2 text-xs text-brand-charcoal">
              <option value="Active">Active</option>
              <option value="Paused">Paused</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Payment</label>
            <select v-model="editingClient.payment_status" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-2.5 py-2 text-xs text-brand-charcoal">
              <option value="Paid">Paid</option>
              <option value="Outstanding">Outstanding</option>
            </select>
          </div>
        </div>

        <!-- Macros & Daily Steps -->
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Calories (kcal)</label>
            <input v-model.number="editingClient.target_calories" type="number" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-sm font-mono text-brand-charcoal" />
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Protein (g)</label>
            <input v-model.number="editingClient.target_protein" type="number" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-sm font-mono text-brand-charcoal" />
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Carbs (g)</label>
            <input v-model.number="editingClient.target_carbs" type="number" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-sm font-mono text-brand-charcoal" />
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Fat (g)</label>
            <input v-model.number="editingClient.target_fat" type="number" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-sm font-mono text-brand-charcoal" />
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Daily Steps Target</label>
            <input v-model.number="editingClient.target_daily_steps" type="number" step="500" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-3 py-2 text-sm font-mono text-brand-charcoal" />
          </div>
          <div>
            <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Training Split</label>
            <select v-model="editingClient.weekly_training_schedule" class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl px-2.5 py-2 text-xs text-brand-charcoal">
              <option v-for="split in trainingSplitOptions" :key="split" :value="split">{{ split }}</option>
            </select>
          </div>
        </div>

        <!-- Program Phase Roadmap Preview -->
        <div class="bg-brand-dark border border-brand-charcoal/10 rounded-2xl p-4 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-[10px] uppercase font-bold text-brand-accent tracking-wider">
              {{ editingProgramTemplate.duration }} Coaching Roadmap ({{ editingProgramTemplate.totalWeeks }} Weeks)
            </span>
            <span class="text-[10px] text-brand-muted">{{ editingProgramTemplate.summary }}</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div
              v-for="phase in editingProgramTemplate.phases"
              :key="phase.phaseNumber"
              class="bg-brand-cream border border-brand-charcoal/10 rounded-xl p-2.5 text-xs"
            >
              <div class="flex items-center justify-between gap-2">
                <p class="font-bold text-brand-charcoal">{{ phase.title }}</p>
                <span class="text-[10px] font-mono text-brand-accent font-bold shrink-0">{{ phase.periodLabel }}</span>
              </div>
              <p class="text-[11px] text-brand-muted mt-0.5">{{ phase.goal }}</p>
            </div>
          </div>
        </div>

        <div>
          <label class="text-[10px] uppercase font-bold text-brand-charcoal/70 block mb-1">Injury / Coaching Restrictions Notes</label>
          <textarea 
            v-model="editingClient.injuries_notes"
            rows="2"
            class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl p-3 text-xs text-brand-charcoal focus:outline-none focus:border-brand-accent shadow-sm"
          ></textarea>
        </div>

        <div class="flex items-center justify-end gap-3 pt-2">
          <button 
            @click="editingClient = null"
            class="px-4 py-2.5 rounded-xl text-xs font-bold text-brand-charcoal/70 hover:text-brand-charcoal"
          >
            Cancel
          </button>
          <button 
            @click="saveTargets"
            class="bg-brand-earth text-white font-heading font-black text-xs uppercase tracking-wider px-6 py-2.5 rounded-xl hover:bg-brand-accent transition-all shadow-md"
          >
            Save Program & Targets
          </button>
        </div>
      </div>
    </div>

    <!-- Stage 1: Coach Intake & PAR-Q+ Review Modal -->
    <div v-if="reviewingClient" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="fixed inset-0 bg-black/60 backdrop-blur-sm" @click="reviewingClient = null"></div>

      <div class="relative w-full max-w-xl max-h-[85vh] overflow-y-auto bg-brand-gray border border-brand-charcoal/15 rounded-3xl p-6 shadow-2xl z-10 space-y-5">
        <div class="flex items-center justify-between pb-3 border-b border-brand-charcoal/10">
          <div>
            <span class="text-xs font-bold text-brand-accent uppercase">Stage 1 · Coach Review</span>
            <h3 class="font-heading font-black text-xl text-brand-charcoal">
              {{ reviewingClient.full_name }} — Assessment & PAR-Q+
            </h3>
          </div>
          <button @click="reviewingClient = null" class="text-brand-charcoal/60 hover:text-brand-charcoal">
            <Icon name="ph:x-bold" class="w-5 h-5" />
          </button>
        </div>

        <div v-if="reviewSavedMsg" class="p-3 bg-emerald-500/15 border border-emerald-500 text-emerald-800 font-bold text-xs rounded-xl flex items-center gap-2">
          <Icon name="ph:check-circle-bold" class="w-4 h-4" />
          <span>{{ reviewSavedMsg }}</span>
        </div>

        <div v-if="store.assessmentsMap.value[reviewingClient.id]" class="space-y-3 text-xs">
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-brand-dark p-3.5 rounded-2xl border border-brand-charcoal/10">
            <div>
              <span class="text-[10px] text-brand-muted uppercase font-bold block">Primary Goal</span>
              <span class="font-bold text-brand-charcoal">{{ store.assessmentsMap.value[reviewingClient.id].health_and_goals.primary_goal }}</span>
            </div>
            <div>
              <span class="text-[10px] text-brand-muted uppercase font-bold block">Duration</span>
              <span class="font-bold text-brand-accent">{{ store.assessmentsMap.value[reviewingClient.id].health_and_goals.preferred_duration }}</span>
            </div>
            <div>
              <span class="text-[10px] text-brand-muted uppercase font-bold block">Height / Weight</span>
              <span class="font-mono font-bold text-brand-charcoal">
                {{ store.assessmentsMap.value[reviewingClient.id].personal.height_cm }}cm · {{ store.assessmentsMap.value[reviewingClient.id].personal.weight_kg }}kg
              </span>
            </div>
            <div>
              <span class="text-[10px] text-brand-muted uppercase font-bold block">Activity Level</span>
              <span class="font-medium text-brand-charcoal">{{ store.assessmentsMap.value[reviewingClient.id].lifestyle.activity_level }}</span>
            </div>
            <div>
              <span class="text-[10px] text-brand-muted uppercase font-bold block">Training Days</span>
              <span class="font-medium text-brand-charcoal">{{ store.assessmentsMap.value[reviewingClient.id].fitness.realistic_days_per_week }}</span>
            </div>
            <div>
              <span class="text-[10px] text-brand-muted uppercase font-bold block">Marketing Consent</span>
              <span class="font-bold" :class="store.healthScreeningsMap.value[reviewingClient.id]?.consents.marketing_photos_optional ? 'text-emerald-700' : 'text-brand-muted'">
                {{ store.healthScreeningsMap.value[reviewingClient.id]?.consents.marketing_photos_optional ? 'Opted In' : 'Private Only' }}
              </span>
            </div>
          </div>

          <div
            v-if="store.healthScreeningsMap.value[reviewingClient.id]?.parq_flagged || store.assessmentsMap.value[reviewingClient.id].has_health_flags"
            class="p-3.5 bg-amber-50 border border-amber-300 rounded-2xl text-amber-900 space-y-1"
          >
            <p class="font-bold flex items-center gap-1.5">
              <Icon name="ph:warning-bold" class="w-4 h-4 shrink-0" />
              Health / PAR-Q+ Flag Raised
            </p>
            <p class="text-[11px]">
              {{ store.healthScreeningsMap.value[reviewingClient.id]?.health_details || store.assessmentsMap.value[reviewingClient.id].health_and_goals.health_notes || 'Client answered Yes to a screening item.' }}
            </p>
          </div>
        </div>

        <div v-else class="p-4 bg-brand-dark border border-brand-charcoal/10 rounded-2xl text-xs text-brand-muted">
          This client has not submitted their Stage 1 Onboarding & PAR-Q+ form yet. They can complete it from their Client Portal (<code>/client/onboarding</code>).
        </div>

        <div class="space-y-1.5">
          <label class="text-[10px] uppercase font-bold text-brand-charcoal/70">Coach Health Clearance Notes</label>
          <textarea
            v-model="reviewNotes"
            rows="2"
            placeholder="e.g. Discussed knee history on onboarding call; cleared for low-impact progression..."
            class="w-full bg-brand-dark border border-brand-charcoal/15 rounded-xl p-3 text-xs text-brand-charcoal focus:outline-none focus:border-brand-accent"
          ></textarea>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-brand-charcoal/10">
          <span class="text-[11px] text-brand-muted">Only coaches should set status to Cleared.</span>
          <div class="flex items-center gap-2">
            <button
              @click="setHealthStatus('review_required')"
              class="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-500/15 text-amber-900 border border-amber-500/40 hover:bg-amber-500/25"
            >
              Flag Review
            </button>
            <button
              @click="setHealthStatus('cleared')"
              class="px-4 py-2 rounded-xl text-xs font-heading font-black uppercase tracking-wider bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
            >
              Mark Cleared
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

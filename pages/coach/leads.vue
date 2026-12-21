<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useSupabase } from '~/composables/useSupabase'

definePageMeta({
  layout: 'coach',
  middleware: ['auth']
})

useHead({
  title: 'Marketing Leads | Endure Fitness Coach Hub'
})

const { supabase, isConfigured } = useSupabase()
const LOCAL_LEADS_KEY = 'endure_marketing_leads_v1'

interface AssessmentLead {
  id: string
  full_name: string
  email: string
  phone?: string
  primary_goal: string
  weight_kg: number
  target_weight_kg?: number
  training_days: string
  biggest_challenge?: string
  preferred_duration?: string
  blueprint?: {
    target_calories?: number
    target_protein?: number
    daily_steps?: number
    recommended_split?: string
  }
  lead_status: 'new' | 'contacted' | 'converted'
  created_at: string
}

const leads = ref<AssessmentLead[]>([])
const loading = ref(true)
const filterStatus = ref<'all' | 'new' | 'contacted' | 'converted'>('all')
const copiedLink = ref(false)

const loadLeads = async () => {
  loading.value = true
  try {
    if (isConfigured && supabase) {
      const { data, error } = await supabase
        .from('assessment_leads')
        .select('*')
        .order('created_at', { ascending: false })
      if (!error && data) {
        leads.value = data as AssessmentLead[]
        return
      }
    }
    if (typeof window !== 'undefined') {
      leads.value = JSON.parse(localStorage.getItem(LOCAL_LEADS_KEY) || '[]')
    }
  } finally {
    loading.value = false
  }
}

onMounted(loadLeads)

const filteredLeads = computed(() => {
  if (filterStatus.value === 'all') return leads.value
  return leads.value.filter(l => l.lead_status === filterStatus.value)
})

const updateLeadStatus = async (lead: AssessmentLead, status: 'new' | 'contacted' | 'converted') => {
  lead.lead_status = status
  if (isConfigured && supabase) {
    await supabase.from('assessment_leads').update({ lead_status: status }).eq('id', lead.id)
  } else if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_LEADS_KEY, JSON.stringify(leads.value))
  }
}

const copyFunnelLink = async () => {
  if (typeof window === 'undefined') return
  const url = `${window.location.origin}/assessment`
  await navigator.clipboard.writeText(url)
  copiedLink.value = true
  setTimeout(() => (copiedLink.value = false), 2500)
}

const whatsappFollowUp = (lead: AssessmentLead) => {
  const digits = (lead.phone || '').replace(/\D/g, '')
  const msg = `Hi ${lead.full_name.split(' ')[0]}! This is Coach Yondy's team at Endure Fitness. Saw your ${lead.primary_goal} Blueprint (${lead.blueprint?.target_calories || ''} kcal) — would you like a quick free chat on how we can help you hit your goal?`
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold text-brand-accent uppercase tracking-widest">60-Second Quiz Funnel</span>
        <h1 class="font-heading font-black text-2xl sm:text-3xl uppercase tracking-tight text-brand-charcoal">
          Marketing Assessment Leads
        </h1>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          @click="copyFunnelLink"
          class="bg-brand-earth hover:bg-brand-accent text-white font-heading font-black text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl shadow-sm transition-all inline-flex items-center gap-1.5"
        >
          <Icon name="ph:link-bold" class="w-4 h-4" />
          <span>{{ copiedLink ? 'Copied /assessment Link ✓' : 'Copy Quiz Link for IG / TikTok' }}</span>
        </button>
      </div>
    </div>

    <!-- Filter Tabs -->
    <div class="flex items-center gap-2 bg-brand-gray p-1 rounded-xl border border-brand-charcoal/10 w-fit">
      <button
        v-for="s in (['all', 'new', 'contacted', 'converted'] as const)"
        :key="s"
        @click="filterStatus = s"
        class="px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all"
        :class="filterStatus === s ? 'bg-brand-earth text-white' : 'text-brand-charcoal/70'"
      >
        {{ s }}
      </button>
    </div>

    <!-- Leads Cards -->
    <div v-if="loading" class="p-10 text-center text-xs text-brand-muted">Loading marketing leads...</div>

    <div v-else-if="filteredLeads.length === 0" class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-10 text-center space-y-2">
      <p class="text-xs text-brand-muted">No leads yet. Share <code>/assessment</code> on your Instagram bio, TikTok, or WhatsApp!</p>
      <NuxtLink to="/assessment" class="inline-block text-xs font-bold text-brand-accent hover:underline">
        Preview the Public 60-Second Quiz →
      </NuxtLink>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div
        v-for="lead in filteredLeads"
        :key="lead.id"
        class="bg-brand-gray border border-brand-charcoal/10 rounded-3xl p-5 shadow-sm space-y-3"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <h3 class="font-heading font-black text-lg text-brand-charcoal">{{ lead.full_name }}</h3>
            <p class="text-[11px] font-mono text-brand-muted">{{ lead.email }} <span v-if="lead.phone">· {{ lead.phone }}</span></p>
          </div>
          <span
            class="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border"
            :class="lead.lead_status === 'converted'
              ? 'bg-emerald-500/15 text-emerald-800 border-emerald-400'
              : lead.lead_status === 'contacted'
                ? 'bg-sky-500/15 text-sky-800 border-sky-400'
                : 'bg-amber-500/15 text-amber-800 border-amber-400'"
          >
            {{ lead.lead_status }}
          </span>
        </div>

        <div class="grid grid-cols-3 gap-2 bg-brand-dark p-3 rounded-2xl text-xs">
          <div>
            <span class="text-[10px] text-brand-muted block">Goal</span>
            <strong class="text-brand-charcoal">{{ lead.primary_goal }}</strong>
          </div>
          <div>
            <span class="text-[10px] text-brand-muted block">Weight</span>
            <strong class="font-mono text-brand-charcoal">
              {{ lead.weight_kg }}kg<span v-if="lead.target_weight_kg"> → {{ lead.target_weight_kg }}kg</span>
            </strong>
          </div>
          <div>
            <span class="text-[10px] text-brand-muted block">Est. Target</span>
            <strong class="font-mono text-brand-accent">{{ lead.blueprint?.target_calories || '—' }} kcal</strong>
          </div>
        </div>

        <p v-if="lead.biggest_challenge" class="text-[11px] text-brand-muted">
          <strong>Roadblock:</strong> {{ lead.biggest_challenge }} · <strong>{{ lead.preferred_duration || '3 Months' }}</strong>
        </p>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-brand-charcoal/10">
          <div class="flex items-center gap-1.5">
            <button
              v-for="st in (['new', 'contacted', 'converted'] as const)"
              :key="st"
              @click="updateLeadStatus(lead, st)"
              class="px-2.5 py-1 rounded-lg text-[10px] font-bold capitalize border transition-all"
              :class="lead.lead_status === st ? 'bg-brand-earth text-white border-brand-earth' : 'bg-brand-dark text-brand-charcoal/70 border-brand-charcoal/15'"
            >
              {{ st }}
            </button>
          </div>

          <a
            v-if="lead.phone"
            :href="whatsappFollowUp(lead)"
            target="_blank"
            rel="noopener"
            class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg inline-flex items-center gap-1"
          >
            <Icon name="ph:whatsapp-logo-fill" class="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

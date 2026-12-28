<script setup lang="ts">
defineProps<{
  imageUrl?: string
  statusText?: string
}>()
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div class="fixed inset-0 bg-brand-earth/80 backdrop-blur-md"></div>

    <div class="relative z-10 w-full max-w-xs bg-brand-cream border border-brand-charcoal/15 rounded-3xl p-6 text-center space-y-5 shadow-2xl">
      <!-- Scanned Photo Preview with Animated Laser Bar -->
      <div class="relative w-36 h-36 mx-auto rounded-2xl overflow-hidden border-2 border-brand-accent shadow-lg bg-brand-dark">
        <img
          v-if="imageUrl"
          :src="imageUrl"
          alt="Analyzing meal"
          class="w-full h-full object-cover"
        />
        <div v-else class="w-full h-full flex items-center justify-center text-brand-accent">
          <Icon name="ph:camera-fill" class="w-10 h-10" />
        </div>
        <div class="scan-laser"></div>
        <div class="absolute inset-0 bg-brand-earth/25 flex items-center justify-center">
          <div class="w-10 h-10 rounded-full border-4 border-brand-sand border-t-transparent animate-spin"></div>
        </div>
      </div>

      <div class="space-y-1.5">
        <span class="text-[10px] font-bold uppercase tracking-widest text-brand-accent">
          Gemini Vision AI
        </span>
        <h3 class="font-heading font-black text-xl uppercase text-brand-charcoal leading-tight">
          {{ statusText || 'Analyzing Your Plate...' }}
        </h3>
        <p class="text-xs text-brand-muted leading-relaxed">
          Detecting ingredients, portion weights, calories & macros
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scan-laser {
  position: absolute;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, #FCF1D0, #22396F, #FCF1D0, transparent);
  box-shadow: 0 0 12px rgba(252, 241, 208, 0.9);
  animation: scanMove 1.6s ease-in-out infinite;
}

@keyframes scanMove {
  0% { top: 8%; opacity: 0.7; }
  50% { top: 88%; opacity: 1; }
  100% { top: 8%; opacity: 0.7; }
}
</style>

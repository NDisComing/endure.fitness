<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const emit = defineEmits<{
  (e: 'captured', payload: { imageBase64: string; mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' }): void
  (e: 'close'): void
}>()

// Auto-suggest sensible meal slot based on current local time (user confirms right before saving!)
const suggestMealTypeByTime = (): 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' => {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 11) return 'Breakfast'
  if (hour >= 11 && hour < 15) return 'Lunch'
  if (hour >= 17 && hour < 22) return 'Dinner'
  return 'Snack'
}

const videoRef = ref<HTMLVideoElement | null>(null)
const stream = ref<MediaStream | null>(null)
const isCameraActive = ref(false)
const isCompressing = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

onMounted(async () => {
  await startCamera()
})

onUnmounted(() => {
  stopCamera()
})

const startCamera = async () => {
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      })
      stream.value = mediaStream
      if (videoRef.value) {
        videoRef.value.srcObject = mediaStream
        isCameraActive.value = true
      }
    } catch (err) {
      console.warn('Camera access unavailable or declined, photo upload remains active.', err)
      isCameraActive.value = false
    }
  }
}

const stopCamera = () => {
  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop())
    stream.value = null
  }
  isCameraActive.value = false
}

// High-efficiency client-side compression (max 800px WebP @ 0.72 -> ~35-65 KB per photo!)
const compressAndEmit = (imgSource: HTMLVideoElement | HTMLImageElement) => {
  isCompressing.value = true
  const canvas = document.createElement('canvas')
  const maxDim = 800
  let width = imgSource instanceof HTMLVideoElement ? imgSource.videoWidth || 640 : imgSource.width
  let height = imgSource instanceof HTMLVideoElement ? imgSource.videoHeight || 480 : imgSource.height

  if (width > height) {
    if (width > maxDim) {
      height = Math.round((height * maxDim) / width)
      width = maxDim
    }
  } else {
    if (height > maxDim) {
      width = Math.round((width * maxDim) / height)
      height = maxDim
    }
  }

  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.drawImage(imgSource, 0, 0, width, height)
    let compressedBase64 = canvas.toDataURL('image/webp', 0.72)
    // Fallback to JPEG if a browser doesn't support WebP canvas encoding
    if (!compressedBase64.startsWith('data:image/webp')) {
      compressedBase64 = canvas.toDataURL('image/jpeg', 0.75)
    }

    isCompressing.value = false
    stopCamera()
    emit('captured', {
      imageBase64: compressedBase64,
      mealType: suggestMealTypeByTime()
    })
  } else {
    isCompressing.value = false
  }
}

const captureFromVideo = () => {
  if (!videoRef.value) return
  compressAndEmit(videoRef.value)
}

const handleFileUpload = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  isCompressing.value = true
  const reader = new FileReader()
  reader.onload = (event) => {
    const img = new Image()
    img.onload = () => compressAndEmit(img)
    img.onerror = () => { isCompressing.value = false }
    img.src = event.target?.result as string
  }
  reader.readAsDataURL(file)
}

const useSamplePlate = () => {
  isCompressing.value = true
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.onload = () => compressAndEmit(img)
  img.onerror = () => { isCompressing.value = false }
  img.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80'
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <!-- Backdrop -->
    <div class="fixed inset-0 bg-black/75 backdrop-blur-sm" @click="emit('close')"></div>

    <!-- Scanner Window -->
    <div class="relative w-full max-w-lg bg-brand-gray border border-brand-charcoal/15 rounded-3xl overflow-hidden shadow-2xl z-10 flex flex-col">
      <!-- Top Bar -->
      <div class="p-4 bg-brand-dark border-b border-brand-charcoal/10 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-brand-accent/15 border border-brand-accent/40 flex items-center justify-center text-brand-accent">
            <Icon name="ph:camera-fill" class="w-4 h-4" />
          </div>
          <div>
            <h3 class="font-heading font-black text-sm uppercase text-brand-charcoal">AI Vision Food Scanner</h3>
            <p class="text-[10px] text-brand-muted">Powered by Google Gemini Flash · Auto-compressed</p>
          </div>
        </div>
        <button @click="emit('close')" class="text-brand-charcoal/60 hover:text-brand-charcoal p-1.5">
          <Icon name="ph:x-bold" class="w-5 h-5" />
        </button>
      </div>

      <!-- Viewfinder / Camera Area -->
      <div class="relative aspect-[4/3] bg-brand-earth overflow-hidden flex items-center justify-center">
        <!-- Live Video Element -->
        <video
          ref="videoRef"
          autoplay
          playsinline
          muted
          class="w-full h-full object-cover"
          :class="!isCameraActive && 'hidden'"
        ></video>

        <!-- Fallback if camera stream not available -->
        <div v-if="!isCameraActive" class="text-center p-6 space-y-3">
          <div class="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mx-auto text-brand-sand shadow-sm">
            <Icon name="ph:image-square-bold" class="w-8 h-8" />
          </div>
          <p class="text-xs text-white/85 max-w-xs mx-auto leading-relaxed">
            Snap a photo or choose one from your gallery. You'll pick Breakfast, Lunch, Dinner, or Snack right before saving.
          </p>
          <div class="flex flex-wrap justify-center gap-2 pt-2">
            <button
              @click="fileInputRef?.click()"
              class="bg-brand-sand hover:bg-white text-brand-earth font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-2 shadow-sm active:scale-95 transition-all"
            >
              <Icon name="ph:upload-simple-bold" class="w-4 h-4" />
              <span>Choose Photo</span>
            </button>
            <button
              @click="useSamplePlate"
              class="bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-2 shadow-sm active:scale-95 transition-all"
            >
              <Icon name="ph:sparkle-fill" class="w-4 h-4 text-brand-sand" />
              <span>Sample Plate</span>
            </button>
          </div>
        </div>

        <!-- Scanning Reticle -->
        <div v-if="isCameraActive" class="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between">
          <div class="flex justify-between">
            <div class="w-8 h-8 border-t-2 border-l-2 border-brand-sand"></div>
            <div class="w-8 h-8 border-t-2 border-r-2 border-brand-sand"></div>
          </div>
          <div class="text-center">
            <span class="bg-black/65 backdrop-blur-md text-[10px] text-brand-sand font-mono uppercase px-3 py-1 rounded-full border border-white/20">
              Center meal in frame
            </span>
          </div>
          <div class="flex justify-between">
            <div class="w-8 h-8 border-b-2 border-l-2 border-brand-sand"></div>
            <div class="w-8 h-8 border-b-2 border-r-2 border-brand-sand"></div>
          </div>
        </div>

        <!-- Compressing Overlay -->
        <div
          v-if="isCompressing"
          class="absolute inset-0 bg-brand-earth/80 backdrop-blur-sm flex flex-col items-center justify-center space-y-2.5 z-20"
        >
          <div class="w-12 h-12 rounded-full border-4 border-brand-sand border-t-transparent animate-spin"></div>
          <p class="font-heading font-black text-sm uppercase tracking-wider text-brand-sand">
            Optimizing Image...
          </p>
        </div>
      </div>

      <!-- Bottom Controls -->
      <div class="p-4 bg-brand-dark border-t border-brand-charcoal/10 flex items-center justify-between gap-3">
        <input
          ref="fileInputRef"
          type="file"
          accept="image/*"
          class="hidden"
          @change="handleFileUpload"
        />

        <button
          @click="fileInputRef?.click()"
          class="p-3 rounded-xl bg-brand-gray hover:bg-brand-sand/80 text-brand-charcoal border border-brand-charcoal/10 flex items-center gap-1.5 text-xs font-bold shadow-sm"
          title="Upload from Gallery"
        >
          <Icon name="ph:folder-open-bold" class="w-5 h-5 text-brand-accent" />
          <span class="hidden sm:inline">Gallery</span>
        </button>

        <!-- Main Shutter Button -->
        <button
          @click="isCameraActive ? captureFromVideo() : fileInputRef?.click()"
          :disabled="isCompressing"
          class="w-16 h-16 rounded-full bg-brand-earth hover:bg-brand-accent text-white border-4 border-brand-gray shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shrink-0 disabled:opacity-50"
          title="Snap Photo"
        >
          <Icon name="ph:aperture-bold" class="w-8 h-8" />
        </button>

        <button
          @click="useSamplePlate"
          class="p-3 rounded-xl bg-brand-gray hover:bg-brand-sand/80 text-brand-charcoal border border-brand-charcoal/10 flex items-center gap-1.5 text-xs font-bold shadow-sm"
          title="Try Sample Plate"
        >
          <Icon name="ph:sparkle-bold" class="w-5 h-5 text-brand-accent" />
          <span class="hidden sm:inline">Sample</span>
        </button>
      </div>
    </div>
  </div>
</template>

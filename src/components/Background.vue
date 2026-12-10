<template>
  <div class="background" :class="{ live: isPlayingFrames || trailActive }" aria-hidden="true">
    <video
      ref="video"
      crossorigin="anonymous"
      :preload="preload"
      loop
      muted
      playsinline
      tabindex="-1"
      @playing="isPlayingFrames = true"
    >
      <source :src="videoSrc" type="video/mp4" />
    </video>
    <canvas v-if="trailEnabled" v-show="trailActive" ref="canvas"></canvas>
  </div>
  <trail-tuner v-if="tuning && trailActive" :initial-style="wantedStyle" @change="applyTuning" />
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, defineAsyncComponent } from 'vue'
import { prefersReducedMotion } from '../lib/motion'
import { tunerAllowed } from '../lib/trailTuning'
import { PixelTrail, TRAIL_STYLES, TRAIL_DEFAULTS, type PixelTrailOptions } from '../lib/pixelTrail'

// Loaded only when asked for, so ordinary visitors never download it.
const TrailTuner = defineAsyncComponent(() => import('./TrailTuner.vue'))

const props = defineProps<{ isPlaying: boolean }>()
const emit = defineEmits<{ 'is-ready': [] }>()

// The lake clip, upscaled 2x with Real-ESRGAN (realesr-animevideov3) from the 1320px original and
// scaled to 1920 wide. Served from the site itself: it is the same origin as the page, so the
// WebGL trail can always read it.
const videoSrc = `${import.meta.env.BASE_URL}video/lakehi-1080-ai.mp4`

const video = ref<HTMLVideoElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
// Until the video really has frames on screen, the backdrop in index.html shows through.
const isPlayingFrames = ref(false)
// With reduced motion the video never plays, so don't download it.
const preload = prefersReducedMotion() ? 'none' : 'auto'
let isReady = false
// Mouse/pen only, and never for visitors who asked for less motion.
const trailEnabled = ref(
  typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches &&
    !prefersReducedMotion()
)
const trailActive = ref(false)
let trail: PixelTrail | null = null
// Read up front: scrolling rewrites the URL and drops the query.
const query = new URLSearchParams(typeof location === 'undefined' ? '' : location.search)
// ?trail=frost|chalk|bone|snow compares the looks; ?tune opens the parameter panel,
// except on the live site.
const wantedStyle = TRAIL_STYLES.find(s => s === query.get('trail'))
const tuning = query.has('tune') && tunerAllowed(globalThis.location?.hostname ?? '')
let fallbackTimer: ReturnType<typeof setTimeout> | undefined

/** Start the pixel trail once the video has a frame; fall back to the plain video on any failure. */
function startTrail() {
  const el = video.value
  if (!trailEnabled.value || trail || !el || !canvas.value) return
  try {
    trail = new PixelTrail(canvas.value, el, { style: wantedStyle ?? TRAIL_DEFAULTS.style })
    trail.renderOnce() // throws if the video can't be read (missing CORS)
    trailActive.value = true
    trail.wake()
  } catch {
    trail?.destroy()
    trail = null
    trailEnabled.value = false
  }
}

function applyTuning(options: PixelTrailOptions) {
  trail?.update(options)
}

function ready() {
  if (isReady) return
  isReady = true
  emit('is-ready')
}

function setPlaying(playing: boolean) {
  const el = video.value
  if (!el) return
  // Reduced motion: leave the still backdrop frame and never start playback.
  if (!playing || prefersReducedMotion()) el.pause()
  else el.play().catch(() => {}) // autoplay can be blocked by the browser; the backdrop stays visible
  trail?.wake()
}

watch(() => props.isPlaying, setPlaying)

/** If the CORS request fails, drop the effect and reload the video the plain way. */
function onCorsError() {
  const el = video.value
  if (!el || !el.crossOrigin) return
  trail?.destroy()
  trail = null
  trailEnabled.value = false
  trailActive.value = false
  el.removeAttribute('crossorigin')
  el.load()
  setPlaying(props.isPlaying)
}

onMounted(() => {
  const el = video.value
  if (!el) return
  // <source> errors don't bubble, so listen in the capture phase.
  el.addEventListener('error', onCorsError, true)
  if (el.readyState >= el.HAVE_FUTURE_DATA || prefersReducedMotion()) ready()
  else el.addEventListener('canplay', ready, { once: true })
  fallbackTimer = setTimeout(ready, 4000)
  if (el.readyState >= el.HAVE_CURRENT_DATA) startTrail()
  else el.addEventListener('loadeddata', startTrail, { once: true })
})

onBeforeUnmount(() => {
  clearTimeout(fallbackTimer)
  video.value?.removeEventListener('canplay', ready)
  video.value?.removeEventListener('loadeddata', startTrail)
  video.value?.removeEventListener('error', onCorsError, true)
  trail?.destroy()
})
</script>

<style scoped>
.background {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  opacity: 0;
  transition: opacity var(--motion-reveal);
}

.background.live {
  opacity: 1;
}

video,
canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>

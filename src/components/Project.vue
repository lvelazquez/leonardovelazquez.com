<template>
  <div
    class="project-wrapper"
    :class="{ 'modal-open': isProjectModalOpen }"
    :style="originStyle"
    role="region"
    :aria-label="`Project: ${project.title}`"
    @keydown.esc="emit('close')"
    @keydown.left.prevent="step(-1)"
    @keydown.right.prevent="step(1)"
  >
    <div class="panel-bar">
      <span class="panel-label" aria-hidden="true">{{ project.name }}</span>
      <button
        ref="closeBtn"
        type="button"
        class="close-btn"
        aria-label="Close project"
        @click="emit('close')"
      >
        <i class="icon-close" aria-hidden="true"></i>
      </button>
    </div>

    <div class="project-header" aria-live="polite">
      <Transition name="copy" mode="out-in">
        <div :key="currentProjectId" class="project-copy">
          <h3 class="title">{{ project.title }}</h3>
          <p class="description">{{ project.description }}</p>
          <ul class="tags" aria-label="Built with">
            <li v-for="tag in project.tags" :key="tag">{{ tag }}</li>
          </ul>
        </div>
      </Transition>
    </div>

    <div class="carousel" role="group" aria-roledescription="carousel" aria-label="Project images">
      <div
        class="stage"
        :style="{ backgroundColor: hexToRgba(project.backgroundColor) }"
        @click="onStageClick"
        @pointerdown="onPointerDown"
        @pointerup="onPointerUp"
      >
        <Transition :name="transitionName">
          <div
            :key="`${currentProjectId}-${currentImageIndex}`"
            class="slide"
            role="group"
            aria-roledescription="slide"
            :aria-label="`Image ${currentImageIndex + 1} of ${count}`"
          >
            <img
              decoding="async"
              draggable="false"
              :alt="`${project.title}, screenshot ${currentImageIndex + 1}`"
              :src="currentUrl"
              @load="markLoaded(currentUrl)"
              @error="markLoaded(currentUrl)"
            />
          </div>
        </Transition>
        <div class="loader" :class="{ loading: isLoading }" aria-hidden="true">
          <Loader v-if="isLoading" />
        </div>
        <button
          type="button"
          aria-label="Previous image"
          class="carousel-control carousel-left"
          @click.stop="step(-1)"
        >
          <span class="icon-left-open" aria-hidden="true"></span>
        </button>
        <button
          type="button"
          aria-label="Next image"
          class="carousel-control carousel-right"
          @click.stop="step(1)"
        >
          <span class="icon-right-open" aria-hidden="true"></span>
        </button>
        <span class="counter" aria-hidden="true">{{ currentImageIndex + 1 }} / {{ count }}</span>
      </div>
      <ol class="filmstrip">
        <li v-for="(image, index) in project.images" :key="`${currentProjectId}-${index}`">
          <button
            type="button"
            class="frame"
            :class="{ active: currentImageIndex === index }"
            :aria-label="`Show image ${index + 1}`"
            :aria-current="currentImageIndex === index"
            @click="goTo(index)"
          >
            <img loading="lazy" decoding="async" alt="" :src="imageUrl(image.image_url, 160)" />
          </button>
        </li>
      </ol>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick, toRef } from 'vue'
import { useScrollLock } from '../composables/useScrollLock'
import projectData from '../data'
import config from '../config'
import Loader from './Loader.vue'
import { hexToRgba } from '../lib/color'

const SWIPE_PX = 40

const props = defineProps<{
  currentProjectId: string
  isProjectModalOpen: boolean
  origin?: { x: number; y: number } | null
}>()
const emit = defineEmits<{ close: [] }>()

// The page behind the phone panel stays put (global.scss applies this on phones only).
useScrollLock(toRef(props, 'isProjectModalOpen'), 'is-project-open')

const currentImageIndex = ref(0)
const transitionName = ref<'swap' | 'next' | 'prev'>('swap')
const loaded = reactive(new Set<string>())
const closeBtn = ref<HTMLButtonElement | null>(null)
let swipeStart: number | null = null
let swiped = false

const project = computed(() => projectData[props.currentProjectId] ?? Object.values(projectData)[0])
const count = computed(() => project.value.images.length)

function imageUrl(file: string, width: number) {
  return `${config.cloudinaryUrl}image/upload/f_auto,q_auto,c_limit,w_${width}/${file}`
}

const currentUrl = computed(() =>
  imageUrl(project.value.images[currentImageIndex.value]?.image_url ?? '', 1200)
)
const isLoading = computed(() => !loaded.has(currentUrl.value))
const markLoaded = (url: string) => loaded.add(url)

// The phone panel scales up from the tile that opened it.
const originStyle = computed(() =>
  props.origin
    ? { '--origin-x': `${props.origin.x}px`, '--origin-y': `${props.origin.y}px` }
    : undefined
)

watch(
  () => props.currentProjectId,
  () => {
    transitionName.value = 'swap'
    currentImageIndex.value = 0
  }
)

// On phones the project opens as a full-width panel: move focus into it.
watch(
  () => props.isProjectModalOpen,
  open => {
    if (open) nextTick(() => closeBtn.value?.focus({ preventScroll: true }))
  }
)

function goTo(index: number) {
  if (index === currentImageIndex.value) return
  transitionName.value = index > currentImageIndex.value ? 'next' : 'prev'
  currentImageIndex.value = index
}

function step(dir: 1 | -1) {
  transitionName.value = dir > 0 ? 'next' : 'prev'
  currentImageIndex.value = (currentImageIndex.value + dir + count.value) % count.value
}

function onPointerDown(event: PointerEvent) {
  swipeStart = event.clientX
  swiped = false
}

function onPointerUp(event: PointerEvent) {
  if (swipeStart === null) return
  const delta = event.clientX - swipeStart
  swipeStart = null
  if (Math.abs(delta) < SWIPE_PX || (event.target as Element).closest('button')) return
  swiped = true
  step(delta < 0 ? 1 : -1)
}

/** A plain click on either half of the image pages through; a swipe already did. */
function onStageClick(event: MouseEvent) {
  if (swiped) return
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
  step(event.clientX < box.left + box.width / 2 ? -1 : 1)
}
</script>

<style lang="scss" scoped>
@use '../styles/media-queries.scss' as media;

/* Phones: a full-screen panel that grows out of the tapped tile. */
.project-wrapper {
  position: fixed;
  inset: var(--navbar-height, var(--size-navbar-mobile)) 0 0;
  z-index: 900;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 var(--space-4) calc(var(--space-6) + env(safe-area-inset-bottom));
  background: var(--color-media-fallback);
  text-shadow: none;
  visibility: hidden;
  opacity: 0;
  transform: scale(0.92);
  transform-origin: var(--origin-x, 50%) var(--origin-y, 50%);
  transition:
    opacity var(--motion-exit),
    transform var(--motion-exit),
    visibility 0s linear var(--duration-fast);

  &.modal-open {
    visibility: visible;
    opacity: 1;
    transform: scale(1);
    transition:
      opacity var(--motion-enter),
      transform var(--motion-move);
  }

  /* Wider screens: an inline panel beside the grid. */
  @media (min-width: media.$bp-ms) {
    &,
    &.modal-open {
      position: relative;
      inset: auto;
      z-index: auto;
      overflow: visible;
      margin-top: var(--space-7);
      padding: var(--space-4);
      border: var(--space-hairline) solid var(--color-panel-border);
      background: var(--color-panel);
      backdrop-filter: blur(var(--blur-panel));
      text-shadow: var(--text-shadow-on-media);
      visibility: visible;
      opacity: 1;
      transform: none;
      transition: none;
    }
  }
}

/* Phones: a bar that stays at the top of the panel while it scrolls. */
.panel-bar {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin: 0 calc(-1 * var(--space-4)) var(--space-3);
  padding-left: var(--space-4);
  border-bottom: var(--space-hairline) solid var(--color-panel-border);
  background: var(--color-media-fallback);
  @media (min-width: media.$bp-ms) {
    display: none;
  }
}

.panel-label {
  overflow: hidden;
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.75;
}

.close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  min-width: calc(var(--size-touch) + var(--space-2));
  min-height: calc(var(--size-touch) + var(--space-2));
  background: none;
  border: none;
  color: var(--color-on-media);
  font-size: var(--text-md);
  cursor: pointer;
}

.project-header {
  /* Reserve room so the image does not jump between short and long projects. */
  @media (min-width: media.$bp-ms) {
    min-height: 12rem;
  }
}

.title {
  font-size: var(--text-xl);
  margin-bottom: var(--space-2);
}

.description {
  margin: 0 0 var(--space-3);
  max-width: 60ch;
  font-size: var(--text-md);
  line-height: 1.5;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-bottom: var(--space-4);

  li {
    padding: var(--space-1) var(--space-3);
    border: var(--space-hairline) solid var(--color-panel-border);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-wide);
  }
}

.stage {
  position: relative;
  width: 100%;
  height: 55vh;
  height: min(55svh, 32rem);
  overflow: hidden;
  background-color: var(--color-control-surface);
  cursor: pointer;
  touch-action: pan-y;
  user-select: none;
  transition: background-color var(--motion-reveal);
  @media (min-width: media.$bp-ms) {
    height: clamp(18rem, calc(100vh - 28rem), 44rem);
  }
}

.slide {
  position: absolute;
  inset: var(--space-4);

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}

.loader {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--motion-exit);
  /* Held back briefly, so a quick load never flashes the spinner. */
  &.loading {
    opacity: 1;
    transition: opacity var(--motion-enter) var(--duration-fast);
  }
}

.carousel-control {
  position: absolute;
  top: 50%;
  width: var(--size-touch);
  height: var(--size-touch);
  border: none;
  color: var(--palette-ink);
  background-color: var(--color-control-surface);
  text-shadow: none;
  box-shadow: 0 var(--space-1) var(--space-3) var(--color-shadow-on-media);
  cursor: pointer;
  transform: translateY(-50%);
  &.carousel-left {
    left: var(--space-3);
  }
  &.carousel-right {
    right: var(--space-3);
  }

  @media (hover: hover) {
    opacity: 0;
    transition:
      opacity var(--motion-exit),
      transform var(--motion-exit);
    .stage:hover &,
    .stage:focus-within & {
      opacity: 1;
      transition:
        opacity var(--motion-enter),
        transform var(--motion-enter);
    }
    .stage &:hover {
      transform: translateY(-50%) scale(1.1);
    }
  }
}

.counter {
  position: absolute;
  right: var(--space-3);
  bottom: var(--space-3);
  padding: var(--space-1) var(--space-3);
  background: var(--color-panel);
  font-size: var(--text-xs);
  font-variant-numeric: tabular-nums;
}

.filmstrip {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);
  padding-top: var(--space-3);
}

.frame {
  display: block;
  width: 3.5rem;
  height: var(--size-touch);
  padding: 0;
  overflow: hidden;
  border: 2px solid transparent;
  background: var(--color-media-fallback);
  cursor: pointer;
  opacity: 0.55;
  transition:
    opacity var(--motion-exit),
    transform var(--motion-exit);

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
  }

  &:hover,
  &.active {
    opacity: 1;
    transition:
      opacity var(--motion-enter),
      transform var(--motion-enter);
  }

  &.active {
    border-color: var(--color-accent);
    transform: translateY(calc(-1 * var(--space-1)));
  }
}

/* Image changes: travel in the paging direction, leaving faster than arriving. */
.next-enter-active,
.prev-enter-active,
.swap-enter-active {
  transition:
    opacity var(--motion-move),
    transform var(--motion-move);
}
.next-leave-active,
.prev-leave-active,
.swap-leave-active {
  transition:
    opacity var(--motion-enter),
    transform var(--motion-enter);
}
.next-enter-from,
.prev-leave-to {
  opacity: 0;
  transform: translateX(18%);
}
.prev-enter-from,
.next-leave-to {
  opacity: 0;
  transform: translateX(-18%);
}
/* A new project grows in from the grid side. */
.swap-enter-active {
  transform-origin: left center;
}
.swap-enter-from {
  opacity: 0;
  transform: scale(0.9);
}
.swap-leave-to {
  opacity: 0;
}

/* Title, description and tags rise one after another. */
.copy-leave-active {
  transition: opacity var(--motion-exit);
}
.copy-leave-to {
  opacity: 0;
}
.copy-enter-active {
  transition: opacity var(--motion-move);
  > * {
    transition: transform var(--motion-move);
  }
}
.copy-enter-from {
  opacity: 0;
  > * {
    transform: translateY(var(--space-4));
  }
}
@media (prefers-reduced-motion: no-preference) {
  .copy-enter-active {
    > :nth-child(2) {
      transition-delay: var(--stagger-step);
    }
    > :nth-child(3) {
      transition-delay: calc(2 * var(--stagger-step));
    }
  }
}
</style>

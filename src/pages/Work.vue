<template>
  <section id="work" class="content-section" aria-labelledby="work-heading">
    <div ref="container" class="work-container" :class="{ revealed }">
      <div class="work-column work-index">
        <h2 id="work-heading">Work</h2>
        <ul class="thumbs-container">
          <li v-for="(project, id, i) in projectData" :key="id" :style="{ '--i': i }">
            <button
              type="button"
              class="thumb-item"
              :class="{ selected: id === currentProjectId }"
              :aria-pressed="id === currentProjectId"
              :aria-label="project.title"
              @click="onSelect(id, $event)"
            >
              <img
                loading="lazy"
                decoding="async"
                alt=""
                :style="{ objectPosition: project.thumbFocus }"
                :width="project.thumbWidth"
                :height="project.thumbHeight"
                :src="imageUrl(project.thumb, 400)"
                :srcset="`${imageUrl(project.thumb, 400)} 400w, ${imageUrl(project.thumb, 800)} 800w`"
                sizes="(min-width: 768px) 20vw, 50vw"
              />
              <span class="caption" aria-hidden="true">{{ project.name }}</span>
            </button>
          </li>
        </ul>
      </div>
      <div class="work-column work-viewer">
        <Project
          :current-project-id="currentProjectId"
          :is-project-modal-open="isProjectModalOpen"
          :origin="origin"
          @close="onClose"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import projectData from '../data'
import config from '../config'
import { Project } from '../components/'
import { useReveal } from '../composables/useReveal'

defineProps<{ currentProjectId: string; isProjectModalOpen: boolean }>()
const emit = defineEmits<{ select: [id: string]; close: [] }>()

const container = ref<HTMLElement | null>(null)
const revealed = useReveal(container)
/** Centre of the last tapped tile: the phone panel grows out of it. */
const origin = ref<{ x: number; y: number } | null>(null)

let lastThumb: HTMLElement | null = null

function imageUrl(thumb: string, width: number) {
  return `${config.cloudinaryUrl}image/upload/f_auto,q_auto,c_limit,w_${width}/${thumb}`
}

function onSelect(id: string, event: MouseEvent) {
  lastThumb = event.currentTarget as HTMLElement
  const box = lastThumb.getBoundingClientRect()
  origin.value = { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  emit('select', id)
}

function onClose() {
  emit('close')
  lastThumb?.focus({ preventScroll: true })
}
</script>

<style lang="scss" scoped>
@use '../styles/media-queries.scss' as media;

#work.content-section {
  padding-inline: var(--space-4);
}

.work-container {
  @media (min-width: media.$bp-ms) {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: var(--space-6);
    align-items: start;
  }
}

.thumbs-container {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
  @media (min-width: media.$bp-lg) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.thumb-item {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 4 / 5;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: var(--radius-lg);
  background: var(--color-media-fallback);
  cursor: pointer;
  transition: transform var(--motion-exit);

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    transition: transform var(--motion-exit);
  }

  /* Selection ring, drawn above the image. */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 3px solid var(--color-accent);
    border-radius: inherit;
    opacity: 0;
    transition: opacity var(--motion-exit);
  }

  &.selected::after {
    opacity: 1;
    transition: opacity var(--motion-enter);
  }

  &:focus-visible {
    outline-offset: 2px;
  }

  @media (hover: hover) {
    &:hover,
    &:focus-visible {
      transform: translateY(calc(-1 * var(--space-1)));
      transition: transform var(--motion-enter);
      img {
        transform: scale(1.06);
        transition: transform var(--motion-reveal);
      }
      .caption::before {
        transform: scaleX(1);
        transition: transform var(--motion-move);
      }
    }
  }
}

.caption {
  position: absolute;
  inset: auto 0 0;
  padding: var(--space-8) var(--space-3) var(--space-3);
  background: linear-gradient(transparent, var(--color-tile-shade) 75%);
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  letter-spacing: var(--tracking-wide);
  line-height: 1.25;
  text-align: left;
  text-transform: uppercase;
  color: var(--color-on-media);

  /* Accent rule that draws in from the left on hover and stays on the selected tile. */
  &::before {
    content: '';
    display: block;
    width: var(--space-6);
    height: 3px;
    margin-bottom: var(--space-2);
    background: var(--color-accent);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--motion-exit);
  }
}

.selected .caption::before {
  transform: scaleX(1);
}

/* Entrance: heading, tiles, then viewer, once, when the section first scrolls into view. */
@media (prefers-reduced-motion: no-preference) {
  h2,
  .thumbs-container li {
    opacity: 0;
  }

  .revealed {
    h2,
    .thumbs-container li {
      animation: rise var(--motion-reveal) both;
    }
    .thumbs-container li {
      animation-delay: calc((var(--i) + 1) * var(--stagger-step));
    }
  }

  /*
   * The viewer fades only, and only on wide screens: a transform would trap the
   * fixed phone panel, and opacity would hide one opened from a deep link.
   */
  @media (min-width: media.$bp-ms) {
    .work-viewer {
      opacity: 0;
    }
    .revealed .work-viewer {
      animation: appear var(--motion-reveal) both;
      animation-delay: calc(3 * var(--stagger-step));
    }
  }
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(var(--space-6));
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes appear {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>

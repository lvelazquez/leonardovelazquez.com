<template>
  <details class="tuner" open>
    <summary>Trail tuner</summary>
    <form @submit.prevent>
      <label>
        <span>Shape</span>
        <select v-model="params.shape">
          <option v-for="shape in TRAIL_SHAPES" :key="shape" :value="shape">{{ shape }}</option>
        </select>
      </label>
      <label>
        <span
          >Largest block <output>{{ params.tile }}px</output></span
        >
        <input v-model.number="params.tile" type="range" min="8" max="256" step="4" />
      </label>
      <label>
        <span>Smallest block</span>
        <select v-model.number="params.levels">
          <option v-for="n in maxLevels(params.tile)" :key="n" :value="n">
            {{ round(smallestBlock(params.tile, n)) }}px ({{ n }} {{ n === 1 ? 'size' : 'sizes' }})
          </option>
        </select>
      </label>
      <label v-for="s in sliders" :key="s.key">
        <span
          >{{ s.label }} <output>{{ params[s.key] }}{{ s.unit }}</output></span
        >
        <input
          v-model.number="params[s.key]"
          type="range"
          :min="s.min"
          :max="s.max"
          :step="s.step"
        />
      </label>
      <label>
        <span>Style</span>
        <select v-model="params.style">
          <option v-for="style in TRAIL_STYLES" :key="style" :value="style">{{ style }}</option>
        </select>
      </label>
      <code>{{ JSON.stringify(params) }}</code>
      <div class="actions">
        <button type="button" @click="copy">Copy values</button>
        <button type="button" @click="reset">Reset</button>
      </div>
      <p role="status">{{ status }}</p>
    </form>
  </details>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import {
  TRAIL_DEFAULTS,
  TRAIL_SHAPES,
  TRAIL_STYLES,
  maxLevels,
  smallestBlock,
  type TrailStyle,
} from '../lib/pixelTrail'
import { loadTuning, saveTuning, type TrailParams } from '../lib/trailTuning'

const props = defineProps<{ initialStyle?: TrailStyle }>()
const emit = defineEmits<{ change: [TrailParams] }>()

// `only` limits a slider to the shape that uses it.
const SLIDERS = [
  { key: 'radius', label: 'Head radius', unit: 'px', min: 10, max: 300, step: 5 },
  { key: 'tail', label: 'Tail length', unit: 's', min: 0.2, max: 4, step: 0.1, only: 'comet' },
  { key: 'taper', label: 'Taper', unit: '', min: 0.2, max: 3, step: 0.1, only: 'comet' },
  {
    key: 'strength',
    label: 'Brush strength',
    unit: '',
    min: 0.05,
    max: 1,
    step: 0.05,
    only: 'even',
  },
  {
    key: 'fade',
    label: 'Fade per frame',
    unit: '',
    min: 0.005,
    max: 0.2,
    step: 0.005,
    only: 'even',
  },
] as const

const params = reactive<TrailParams>(loadTuning())
if (props.initialStyle) params.style = props.initialStyle
const status = ref('')

const sliders = computed(() => SLIDERS.filter(s => !('only' in s) || s.only === params.shape))
const round = (n: number) => Math.round(n * 10) / 10

watch(
  params,
  () => {
    // A smaller tile allows fewer sizes.
    const most = maxLevels(params.tile)
    if (params.levels > most) params.levels = most
    status.value = ''
    saveTuning(params)
    emit('change', { ...params })
  },
  { immediate: true }
)

function reset() {
  Object.assign(params, TRAIL_DEFAULTS)
}

async function copy() {
  try {
    await navigator.clipboard.writeText(JSON.stringify(params))
    status.value = 'Copied'
  } catch {
    status.value = 'Copy failed: select the values above'
  }
}
</script>

<style scoped>
.tuner {
  position: fixed;
  right: var(--space-4);
  bottom: var(--space-4);
  z-index: var(--layer-debug);
  width: var(--size-panel);
  max-width: calc(100% - 2 * var(--space-4));
  max-height: calc(100% - var(--size-navbar) - 2 * var(--space-4));
  overflow-y: auto;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-on-surface);
  font-family: var(--font-body);
  font-size: var(--text-xs);
  text-align: left;
}

summary {
  cursor: pointer;
  font-weight: var(--weight-bold);
}

form,
label {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

form {
  gap: var(--space-3);
  margin-top: var(--space-3);
}

label {
  margin: 0;
}

label span {
  display: flex;
  justify-content: space-between;
}

input,
select {
  width: 100%;
}

code {
  overflow-wrap: anywhere;
  user-select: all;
}

.actions {
  display: flex;
  gap: var(--space-2);
}

button {
  flex: 1;
  padding: var(--space-2);
}

p {
  margin: 0;
}
</style>

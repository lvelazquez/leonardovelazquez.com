<template>
  <svg
    class="loader-grid"
    width="56"
    height="56"
    viewBox="0 0 56 56"
    role="img"
    aria-label="Loading"
    shape-rendering="crispEdges"
  >
    <rect
      v-for="cell in CELLS"
      :key="`${cell.col}-${cell.row}`"
      class="cell"
      :x="cell.col * PITCH"
      :y="cell.row * PITCH"
      width="16"
      height="16"
      :style="{ '--wave': cell.col + cell.row }"
    />
  </svg>
</template>

<script setup lang="ts">
// A 3x3 grid of squares with a wave crossing it corner to corner.
// `--wave` is the cell's diagonal (0-4): cells on one diagonal move together.
const PITCH = 20
const CELLS = [0, 1, 2].flatMap(row => [0, 1, 2].map(col => ({ col, row })))
</script>

<style scoped>
.loader-grid {
  box-sizing: content-box;
  padding: var(--space-4);
  background: var(--color-panel);
}

.cell {
  fill: var(--color-on-media);
  transform-box: fill-box;
  transform-origin: center;
}

@media (prefers-reduced-motion: no-preference) {
  .cell {
    animation: wave var(--duration-loop) var(--ease-linear) infinite;
    /* Negative delay: the wave is already under way when the spinner appears. */
    animation-delay: calc(var(--duration-loop) * (var(--wave) - 8) / 8);
  }
}

@keyframes wave {
  0%,
  60%,
  100% {
    transform: scale(1);
    fill: var(--color-on-media);
    opacity: 0.35;
  }
  30% {
    transform: scale(0.6);
    fill: var(--color-accent);
    opacity: 1;
  }
}
</style>

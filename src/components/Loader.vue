<template>
  <svg
    class="loader-comet"
    width="72"
    height="72"
    viewBox="0 0 64 64"
    role="img"
    aria-label="Loading"
  >
    <g
      v-for="(tile, step) in RING"
      :key="step"
      :transform="`translate(${tile.x * TILE} ${tile.y * TILE})`"
      :style="{ '--step': step }"
      :class="`tile tile-${step}`"
    >
      <rect class="block block-large" width="15" height="15" />
      <g class="block block-medium">
        <rect v-for="(p, i) in MEDIUM" :key="i" :x="p.x" :y="p.y" width="7" height="7" />
      </g>
      <g class="block block-small">
        <rect v-for="(p, i) in SMALL" :key="i" :x="p.x" :y="p.y" width="3" height="3" />
      </g>
    </g>
  </svg>
</template>

<script setup lang="ts">
// The pointer trail in miniature: a comet of square blocks circling a ring of tiles.
// Each tile goes whole block -> halves -> quarters -> gone, the trail's three block sizes.
const TILE = 16

/** Ring of tiles on a 4x4 grid, in travel order. */
const RING = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 2, y: 0 },
  { x: 3, y: 0 },
  { x: 3, y: 1 },
  { x: 3, y: 2 },
  { x: 3, y: 3 },
  { x: 2, y: 3 },
  { x: 1, y: 3 },
  { x: 0, y: 3 },
  { x: 0, y: 2 },
  { x: 0, y: 1 },
]
const MEDIUM = [
  { x: 0, y: 0 },
  { x: 8, y: 0 },
  { x: 8, y: 8 },
]
const SMALL = [
  { x: 4, y: 0 },
  { x: 12, y: 4 },
  { x: 0, y: 8 },
  { x: 8, y: 12 },
]
</script>

<style scoped lang="scss">
.loader-comet {
  box-sizing: content-box;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-panel);
}

.block {
  fill: var(--color-on-media);
  opacity: 0;
}

/* Reduced motion: the comet holds still, head at the end of the top edge. */
.tile-3 .block-large {
  opacity: 1;
}
.tile-2 .block-medium {
  opacity: 0.65;
}
.tile-1 .block-small {
  opacity: 0.35;
}

@media (prefers-reduced-motion: no-preference) {
  .tile .block {
    animation: var(--duration-trail) var(--ease-linear) infinite;
    animation-delay: calc(var(--duration-trail) * (var(--step) - 12) / 12);
  }
  .tile .block-large {
    animation-name: large;
  }
  .tile .block-medium {
    animation-name: medium;
  }
  .tile .block-small {
    animation-name: small;
  }
}

/* Hard cuts rather than fades, so the blocks stay crisp. */
@keyframes large {
  0%,
  16.6% {
    opacity: 1;
  }
  16.7%,
  100% {
    opacity: 0;
  }
}
@keyframes medium {
  0%,
  16.6% {
    opacity: 0;
  }
  16.7%,
  41.6% {
    opacity: 0.65;
  }
  41.7%,
  100% {
    opacity: 0;
  }
}
@keyframes small {
  0%,
  41.6% {
    opacity: 0;
  }
  41.7%,
  66.6% {
    opacity: 0.35;
  }
  66.7%,
  100% {
    opacity: 0;
  }
}
</style>

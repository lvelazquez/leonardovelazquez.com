<template>
  <div :class="['brand-logo', `${color}-logo`, `${type}-logo`]">
    <Logo class="logo" />
    <component :is="heading ? 'h1' : 'p'" class="brand-title">
      <span>Leonardo Vel&aacute;zquez</span>
      <span class="sub-header">Software Developer</span>
    </component>
  </div>
</template>

<script setup lang="ts">
import Logo from './Logo.vue'

withDefaults(
  defineProps<{ color?: 'white' | 'black'; type?: 'header' | 'intro'; heading?: boolean }>(),
  { color: 'white', type: 'header', heading: false }
)
</script>

<style lang="scss" scoped>
@use '../styles/media-queries.scss' as media;

.white-logo {
  color: var(--color-on-media);
  svg {
    fill: var(--color-on-media);
    filter: var(--filter-shadow-on-media);
  }
}
.black-logo {
  color: var(--color-on-surface);
  text-shadow: none;
  svg {
    fill: var(--color-on-surface);
  }
}

.brand-logo {
  display: flex;
  text-transform: uppercase;

  .brand-title {
    font-family: var(--font-display);
    font-weight: var(--weight-bold);
    font-size: var(--text-3xl);
    white-space: nowrap;
    width: 100%;
    line-height: 0.75;
    margin: 0;
    letter-spacing: var(--tracking-wide);
    text-shadow: var(--text-shadow-on-media);
    span:first-child {
      margin-bottom: 0.1em;
    }
    span {
      display: block;
    }
  }
}

.header-logo {
  align-items: center;
  gap: var(--space-2);
  .logo {
    flex: none;
    width: 2rem;
    height: 2rem;
  }
  .brand-title {
    font-size: clamp(0.85rem, 3.9vw, 1.1rem);
    letter-spacing: 0.15px;
    line-height: 0.9;
    text-shadow: none;
    span:first-child {
      margin-bottom: 0.15em;
    }
  }
  .sub-header {
    font-size: 0.72em;
    font-weight: var(--weight-semibold);
    letter-spacing: var(--tracking-wide);
    opacity: 0.75;
  }
  @media (min-width: media.$bp-ms) {
    gap: 0;
    .brand-title {
      line-height: 0.8;
      span:first-child {
        margin-bottom: 0.1em;
      }
    }
    .sub-header {
      font-size: inherit;
      font-weight: inherit;
      letter-spacing: inherit;
      opacity: 1;
    }
    .brand-title {
      font-size: var(--text-xl);
    }
    .logo {
      width: 2.5rem;
      height: 2.5rem;
    }
  }
  @media (min-width: media.$bp-md) {
    .brand-title {
      font-size: 1.6rem;
    }
    .logo {
      width: 2.6rem;
      height: 2.6rem;
    }
  }
  @media (min-width: media.$bp-lg) {
    .logo {
      width: 3.3rem;
      height: 3.3rem;
    }
    .brand-title {
      font-size: var(--text-2xl);
    }
  }
}

.intro-logo {
  flex-direction: column;
  @media (min-width: media.$bp-ms) {
    flex-direction: row;
  }
  .logo {
    margin: 0 auto;
    width: 5rem;
    height: 4.2rem;
  }
  .brand-title {
    text-align: center;
    font-size: clamp(2rem, 10.5vw, var(--text-3xl));
    line-height: 1;
    margin-bottom: var(--space-4);
    @media (min-width: media.$bp-ms) {
      font-size: var(--text-3xl);
    }
    span {
      margin: 0 auto;
      width: 100%;
      white-space: normal;
      @media (min-width: media.$bp-sm) {
        width: 80%;
      }
      @media (min-width: media.$bp-ms) {
        white-space: nowrap;
        text-align: left;
        line-height: 0.75;
        width: 100%;
      }
    }
  }
}
</style>

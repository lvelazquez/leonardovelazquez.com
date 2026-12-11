<template>
  <nav
    class="navbar"
    aria-label="Primary"
    :class="{ 'navbar-hide': hidden && !isMenuOpen, 'menu-open': isMenuOpen }"
    @keydown.esc="closeMenu"
  >
    <div class="navbar-header">
      <nav-link class="navbar-logo nav-item" to="intro" @navigate="onNavigate">
        <BrandLogo type="header" color="black" />
      </nav-link>
      <div id="primary-menu" class="navbar-right" :class="{ 'navbar-collapse': !isMenuOpen }">
        <ul class="nav-list">
          <li v-for="(item, i) in items" :key="item.id" class="nav-list-item" :style="{ '--i': i }">
            <nav-link
              :to="item.id"
              class="nav-item"
              :class="{ active: currentSectionId === item.id }"
              :current="currentSectionId === item.id"
              @navigate="onNavigate"
              >{{ item.label }}</nav-link
            >
          </li>
          <li class="nav-list-item" :style="{ '--i': items.length }">
            <a class="nav-item" :href="resumeLink" download="LeonardoVelazquezResume">
              <i class="icon-download-alt" aria-hidden="true"></i>
              Resume
            </a>
          </li>
        </ul>
      </div>
      <button
        type="button"
        class="navbar-menu-btn"
        aria-controls="primary-menu"
        :aria-expanded="isMenuOpen"
        :aria-label="isMenuOpen ? 'Close menu' : 'Menu'"
        @click="isMenuOpen = !isMenuOpen"
      >
        <i :class="isMenuOpen ? 'icon-close' : 'icon-menu'" aria-hidden="true"></i>
      </button>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useScrollLock } from '../composables/useScrollLock'
import NavLink from './NavLink.vue'
import BrandLogo from './BrandLogo.vue'
import type { SectionId } from '../lib/sections'

defineProps<{ resumeLink: string; currentSectionId: string; hidden: boolean }>()
const emit = defineEmits<{ navigate: [id: SectionId] }>()

const items: { id: SectionId; label: string }[] = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About me' },
  { id: 'contact', label: 'Contact' },
]

const isMenuOpen = ref(false)
useScrollLock(isMenuOpen, 'is-menu-open')

function closeMenu() {
  isMenuOpen.value = false
}

function onNavigate(id: SectionId) {
  closeMenu()
  emit('navigate', id)
}
</script>

<style lang="scss" scoped>
@use '../styles/media-queries.scss' as media;

.navbar {
  position: fixed;
  top: 0;
  width: 100%;
  /* Clears a notch or status bar when the page runs edge to edge. */
  padding-top: env(safe-area-inset-top);
  font-family: var(--font-display);
  text-transform: uppercase;
  z-index: 1000;
  color: var(--color-on-surface);
  background-color: var(--color-surface);
  /* "none", not translateY(0): any transform would trap the fixed menu sheet inside the bar. */
  transform: none;
  transition: transform var(--motion-enter);
}

/* Off-screen at the top of the page, but revealed if a keyboard user tabs into it. */
.navbar-hide:not(:focus-within) {
  transform: translateY(-100%);
  transition: transform var(--motion-exit);
}

.navbar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: var(--size-navbar-mobile);
  padding-inline: env(safe-area-inset-left) env(safe-area-inset-right);
  @media (min-width: media.$bp-ms) {
    align-items: stretch;
    min-height: 0;
  }
}

.nav-list-item {
  padding: 0;
  margin: 0;
  display: flex;
  background-color: transparent;
  transition: background-color var(--motion-exit);

  .nav-item {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    width: 100%;
    padding: var(--space-4);
    font-weight: var(--weight-medium);
    &.active {
      color: var(--color-on-surface-inverse);
      background-color: var(--color-surface-inverse);
    }
    @media (min-width: media.$bp-ms) {
      padding: 1.7rem var(--space-4);
    }
    @media (min-width: media.$bp-lg) {
      padding: var(--space-6);
    }
  }

  @media (hover: hover) {
    &:hover {
      color: var(--color-on-hover-surface);
      background-color: var(--color-hover-surface);
      transition: background-color var(--motion-enter);
    }
  }
}

.navbar-logo {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-width: 0;
  padding: var(--space-2) 0 var(--space-2) var(--space-4);
  font-weight: var(--weight-bold);
  @media (min-width: media.$bp-ms) {
    padding: var(--space-3) 0 var(--space-3) var(--space-3);
  }
}

.navbar-menu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: var(--size-navbar-mobile);
  height: var(--size-navbar-mobile);
  padding: 0;
  border: none;
  font-size: var(--text-xl);
  cursor: pointer;
  background-color: transparent;
  color: var(--color-on-surface);
}

/*
 * Phones: the menu is a full-screen sheet under the bar, with big targets that
 * slide in one after another. Hidden (not just transparent) while closed.
 */
@media (max-width: calc(media.$bp-ms - 1px)) {
  .navbar-right {
    position: fixed;
    inset: calc(var(--size-navbar-mobile) + env(safe-area-inset-top)) 0 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: var(--space-4) var(--space-4) calc(var(--space-6) + env(safe-area-inset-bottom));
    background-color: var(--color-surface);
    visibility: visible;
    opacity: 1;
    transition:
      opacity var(--motion-enter),
      visibility 0s;

    &.navbar-collapse {
      visibility: hidden;
      opacity: 0;
      transition:
        opacity var(--motion-exit),
        visibility 0s linear var(--duration-fast);
    }
  }

  .nav-list-item {
    border-bottom: var(--space-hairline) solid var(--color-panel-border-on-surface);

    .nav-item {
      min-height: calc(var(--size-touch) + var(--space-4));
      padding: var(--space-4) var(--space-2);
      font-size: var(--text-xl);
      font-weight: var(--weight-semibold);
      letter-spacing: var(--tracking-wide);
      &.active {
        color: var(--color-accent-text);
        background-color: transparent;
        &::after {
          content: '';
          width: var(--space-2);
          height: var(--space-2);
          margin-left: auto;
          border-radius: 50%;
          background: currentColor;
        }
      }
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .menu-open .nav-list-item {
      animation: slide-in var(--motion-move) backwards;
      animation-delay: calc(var(--i) * var(--stagger-step));
    }
  }
}

@keyframes slide-in {
  from {
    opacity: 0;
    transform: translateY(var(--space-4));
  }
}

@media (min-width: media.$bp-ms) {
  .nav-list {
    display: flex;
  }

  .navbar-right,
  .navbar-collapse {
    display: inline-flex;
    position: relative;
    margin-left: auto;
    align-items: center;
    .nav-item {
      font-size: var(--text-xs);
    }
  }

  .navbar-menu-btn {
    display: none;
  }
}
</style>

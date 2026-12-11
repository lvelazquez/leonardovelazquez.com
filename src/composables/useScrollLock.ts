import { watch, onBeforeUnmount, type Ref } from 'vue'

/**
 * While `active` is true, tag <html> with `className`. global.scss turns the tag into a
 * page scroll lock on phones only, so an overlay never leaves the page moving behind it and
 * a wide screen (where the same state shows inline) keeps scrolling.
 */
export function useScrollLock(active: Ref<boolean>, className: string) {
  const set = (on: boolean) => {
    if (typeof document !== 'undefined') document.documentElement.classList.toggle(className, on)
  }
  watch(active, set, { immediate: true })
  onBeforeUnmount(() => set(false))
}

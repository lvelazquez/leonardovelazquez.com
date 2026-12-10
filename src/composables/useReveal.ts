import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/** Turns true the first time `target` scrolls into view; true at once without IntersectionObserver. */
export function useReveal(target: Ref<HTMLElement | null>, threshold = 0.15) {
  const revealed = ref(false)
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    if (!target.value || typeof IntersectionObserver === 'undefined') {
      revealed.value = true
      return
    }
    observer = new IntersectionObserver(
      entries => {
        if (!entries.some(e => e.isIntersecting)) return
        revealed.value = true
        observer?.disconnect()
      },
      { threshold }
    )
    observer.observe(target.value)
  })

  onBeforeUnmount(() => observer?.disconnect())

  return revealed
}

// Défilement vers une ancre via Lenis (repli natif si Lenis n'est pas encore prêt)
export function useScroll() {
  const { $lenis } = useNuxtApp()
  function scrollToId(hash) {
    const el = document.querySelector(hash)
    if (!el) return
    if ($lenis) $lenis.scrollTo(el, { duration: 1.4, easing: t => 1 - Math.pow(1 - t, 4) })
    else el.scrollIntoView({ behavior: 'smooth' })
  }
  // Bloque / relance le défilement de la page (fenêtres ouvertes)
  const lock = () => $lenis?.stop()
  const unlock = () => $lenis?.start()
  return { scrollToId, lock, unlock }
}

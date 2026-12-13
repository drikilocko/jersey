// Lance `cb` une seule fois, quand l'élément arrive à moins d'un écran de la zone visible
// et que la page a fini de charger : les carrousels (Three.js, vidéos) ne gênent plus
// le premier affichage (FCP / LCP).
export function whenNear(el, cb, margin = '100% 0px') {
  let io = null
  let done = false
  const start = () => {
    if (done || !el) return
    io = new IntersectionObserver(entries => {
      if (done || !entries.some(e => e.isIntersecting)) return
      done = true
      io.disconnect()
      cb()
    }, { rootMargin: margin })
    io.observe(el)
  }
  if (document.readyState === 'complete') start()
  else addEventListener('load', start, { once: true })
  return () => {
    done = true
    io?.disconnect()
    removeEventListener('load', start)
  }
}

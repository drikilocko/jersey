import Lenis from 'lenis'

// Défilement fluide de toute la page (molette, pavé tactile, ancres)
export default defineNuxtPlugin(() => {
  const lenis = new Lenis({
    lerp: 0.085,          // inertie douce (plus petit = plus glissé)
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
    smoothWheel: true,
    syncTouch: false,     // le tactile garde le défilement natif (plus naturel sur téléphone)
    gestureOrientation: 'vertical',
    anchors: false,       // les ancres sont gérées dans useScroll (décalage du header)
    // Section 1 → 2 en un seul geste (molette, pavé tactile, doigt)
    virtualScroll: data => heroSnap(data),
  })

  // ---- Section 1 : un coup de défilement suffit pour passer à la section 2 (et inversement) ----
  let snapping = false
  function heroSnap({ deltaY, event }) {
    const s2 = document.getElementById('section2')
    if (!s2) return true // pas sur l'accueil (checkout…)
    const end = s2.offsetTop
    const y = lenis.animatedScroll
    if (snapping) {
      if (event.cancelable) event.preventDefault()
      return false
    }
    if (Math.abs(deltaY) < 2) return true
    let target = null
    if (deltaY > 0 && y < end - 4) target = end // vers le bas depuis la section 1
    else if (deltaY < 0 && y > 4 && y <= end + 4) target = 0 // vers le haut depuis le début de la section 2
    if (target === null) return true
    if (event.cancelable) event.preventDefault()
    snapping = true
    lenis.scrollTo(target, {
      duration: 1.5,
      easing: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      lock: true,
      force: true,
      onComplete: () => { setTimeout(() => { snapping = false }, 250) },
    })
    return false
  }

  function raf(time) {
    lenis.raf(time)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)

  // Parallaxe douce : chaque [data-parallax="vitesse"] glisse un peu selon sa distance
  // au centre de l'écran (les titres plus que les sous-titres : effet de profondeur)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const parallax = () => {
    if (still) return
    const mid = innerHeight / 2
    document.querySelectorAll('[data-parallax]').forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0
      const shift = parseFloat(el.dataset.shift || '0')
      const r = el.getBoundingClientRect()
      const center = r.top - shift + r.height / 2
      if (center < -innerHeight || center > innerHeight * 2) return
      const y = Math.round((mid - center) * speed * 10) / 10
      el.dataset.shift = y
      el.style.transform = `translate3d(0, ${y}px, 0)`
    })
  }
  lenis.on('scroll', parallax)
  addEventListener('load', parallax)

  // Header : masqué en descendant, visible en remontant / en haut de page
  lenis.on('scroll', ({ scroll, direction }) => {
    const header = document.querySelector('header')
    if (!header) return
    // texte foncé une fois passé sur les sections blanches
    const hero = document.getElementById('section1')
    const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - header.offsetHeight : 0
    header.classList.toggle('header-light', scroll >= heroEnd * 0.82)

    if (scroll <= 50) header.classList.remove('header-hidden')
    else if (direction === 1) header.classList.add('header-hidden')
    else if (direction === -1) header.classList.remove('header-hidden')
  })

  return { provide: { lenis } }
})

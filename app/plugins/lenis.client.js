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
  })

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

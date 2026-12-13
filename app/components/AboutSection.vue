<template>
  <section id="section2" ref="sectionEl" class="section2">
    <!-- Transition « encre » entre l'image de la section 1 et cette page blanche -->
    <div ref="seamEl" class="seam" aria-hidden="true" />
    <div class="container" style="position: relative; z-index: 2;">
      <h2 id="about-title" ref="titleEl" data-parallax="0.08"><FxText :text="t('about-title')" effect="multi" /></h2>
      <p id="about-text" ref="textEl" data-parallax="0.04"><FxText :text="t('about-text')" effect="multi" block /></p>
      <!-- Adebayor, en gris, juste sous le texte ; apparaît pendant l'écriture -->
      <img
        ref="photoEl"
        class="about-photo fx-sync"
        src="/assets/slide/6.jpg"
        alt="Sheyi Emmanuel Adebayor"
        width="259"
        height="194"
        loading="lazy"
        decoding="async"
        data-parallax="0.02"
      >
    </div>
  </section>
</template>

<script setup>
import { createInkSeam } from '~/composables/inkSeam.js'

const { t } = useLang()
const sectionEl = ref(null)
const seamEl = ref(null)
const titleEl = ref(null)
const textEl = ref(null)
const photoEl = ref(null)
let destroy = null
let ro = null

// La photo prend la largeur de la plus longue ligne du sous-titre
function fitPhoto() {
  const p = textEl.value
  const img = photoEl.value
  if (!p || !img) return
  const range = document.createRange()
  range.selectNodeContents(p)
  const lines = new Map()
  for (const r of range.getClientRects()) {
    if (!r.width) continue
    const key = Math.round(r.top / 4)
    const line = lines.get(key) || { left: Infinity, right: -Infinity }
    line.left = Math.min(line.left, r.left)
    line.right = Math.max(line.right, r.right)
    lines.set(key, line)
  }
  let widest = 0
  for (const l of lines.values()) widest = Math.max(widest, l.right - l.left)
  if (widest > 0) img.style.width = `${Math.round(widest)}px`
}

onMounted(() => {
  document.fonts.ready.then(fitPhoto)
  ro = new ResizeObserver(() => fitPhoto())
  ro.observe(textEl.value)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const hero = document.getElementById('section1')
  const image = hero?.querySelector('.section1-top-image')
  if (!hero || !image) return
  try {
    destroy = createInkSeam({ hero, image, next: sectionEl.value, text: titleEl.value, el: seamEl.value, src: ['/hero.webp'] })
  } catch (e) {
    console.warn('Transition encre indisponible :', e.message)
  }
})
onBeforeUnmount(() => {
  destroy?.()
  ro?.disconnect()
})
</script>

<template>
  <!-- Section 5 : galerie photos en carrousel 3D, incliné de 3°, défilement automatique infini (fond blanc) -->
  <section id="section5" ref="section" class="carousel-section gallery-carousel" :class="{ 'is-visible': revealed }">
    <canvas ref="canvas" class="carousel-canvas" aria-hidden="true" />
    <div class="sr-only">
      <img v-for="src in IMAGES" :key="src" :src="src" alt="Gallery" loading="lazy" decoding="async">
    </div>
  </section>
</template>

<script setup>
import { whenNear } from '~/composables/whenNear'

const IMAGES = [1, 2, 3, 4, 5, 6, 7, 8].map(n => `/assets/slide/${n}.jpg`)

const section = useTemplateRef('section')
const canvas = useTemplateRef('canvas')
const revealed = ref(false)

let destroy = () => {}
let cancel = () => {}
let alive = true
onMounted(() => {
  // Three.js et les médias ne se chargent qu'à l'approche de la section
  cancel = whenNear(section.value, async () => {
  const { createCylinderCarousel } = await import('~/composables/cylinderCarousel')
  if (!alive) return
  destroy = createCylinderCarousel({
    section: section.value,
    canvas: canvas.value,
    mode: 'image',
    items: IMAGES,
    copies: 2, // 16 cartes : le saut de la boucle se fait loin derrière, invisible
    // valeurs mesurées sur la référence (unités de maquette : 1536 de large)
    slide: {
      desktop: { width: 470, height: 443, gap: 14 },
      mobile: { width: 228, height: 254, gap: 8 }, // téléphone : grandes cartes (≈ 1,7 visibles), comme la référence
    },
    flat: false, // cartes courbées avec le cylindre
    curve: 4.2, // cylindre très large : courbure douce
    perspective: 800,
    mobileCurve: 2.4, // téléphone : courbure plus marquée
    mobilePerspective: 620, // caméra proche : les cartes du bord rapetissent par la perspective
    dim: false, // pas d'assombrissement
    radius: 0, // coins droits
    tilt: false, // ne réagit pas à la souris
    spec: false, // pas de reflet
    interactive: false, // statique : ni glisser, ni clic, ni pavé tactile
    autoplay: 0.22, // défilement automatique (cartes par seconde)
    roll: 3, // inclinaison du carrousel (degrés)
    hideAngle: 1.5,
    maxHeight: 0.8,
    offsetY: 0,
    motionLerp: 0.075,
    onVisible: () => { revealed.value = true },
  })
  })
})
onBeforeUnmount(() => {
  alive = false
  cancel()
  destroy()
})
</script>

<style scoped>
.gallery-carousel {
  background: #fff;
}
</style>

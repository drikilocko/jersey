<template>
  <!-- Section 3 : maillots enroulés sur un cylindre (WebGL), sans fond -->
  <section id="section3" ref="section" class="carousel-section" :class="{ 'is-visible': revealed }">
    <!-- pas de parallaxe : le titre ne doit jamais descendre sur les maillots -->
    <div ref="head" class="jersey-head">
      <h2 class="jersey-title"><FxText text="SEA JERSEY" effect="multi" /></h2>
      <p class="jersey-sub"><FxText :text="lang === 'fr' ? 'Signé de ma main, pour vous' : 'Signed by me, for you'" effect="multi" /></p>
    </div>
    <canvas ref="canvas" class="carousel-canvas" aria-hidden="true" />
    <nav class="sr-only">
      <button v-for="(p, i) in PRODUCTS" :key="i" type="button" @click="openModal(i)">Signed Item {{ i + 1 }}</button>
    </nav>
    <CarouselArc ref="arcComp" />
  </section>
</template>

<script setup>
import { whenNear } from '~/composables/whenNear'
import { jerseyStage } from '~/composables/jerseyStage'

// Vidéos « alpha empilé » (couleur en haut, masque en bas), H.264 30 i/s, boucle sans coupure :
// transparence lue partout, iPhone compris. Vitesse déjà intégrée au fichier (lecture ×1).
const PRODUCTS = [
  // stackedSmall : même vidéo en demi-résolution pour les téléphones (4× moins de pixels à décoder)
  { stacked: '/assets/jersey-1.mp4', stackedSmall: '/assets/jersey-1-sm.mp4' },
  { stacked: '/assets/jersey-2.mp4', stackedSmall: '/assets/jersey-2-sm.mp4' },
]

const section = useTemplateRef('section')
const canvas = useTemplateRef('canvas')
const arcComp = useTemplateRef('arcComp')
const head = useTemplateRef('head')
const revealed = ref(false)
const { open: openModal } = useProductModal()
const { lang } = useLang()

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
    arc: arcComp.value?.path,
    mode: 'video',
    items: PRODUCTS,
    copies: 3, // le cylindre a besoin de plusieurs maillots : ils sont répétés
    slide: {
      desktop: { width: 640, height: 640, gap: 30 },
      mobile: { width: 250, height: 250, gap: -30 }, // maillots latéraux à moitié visibles au bord de l’écran
    },
    curve: 1.25,
    billboard: true, // maillots latéraux non déformés : même rendu que le central, en plus petit
    sideScale: 0.72, // taille des maillots latéraux
    maxVisible: 1.6, // seuls le maillot central et ses deux voisins sont visibles
    maxHeight: 0.9,
    // les maillots occupent l'espace sous le titre « SEA JERSEY » (+ 28 px d'air) et au-dessus de l'arc
    reserveTop: () => (head.value ? head.value.offsetTop + head.value.offsetHeight + 28 : 0),
    reserveBottom: () => 56,
    offsetY: -10,
    motionLerp: 0.085,
    onOpen: i => openModal(i),
    onVisible: () => { revealed.value = true },
  })
  jerseyStage.set(destroy) // le pop-up produit s'en sert pour la transition
  })
})
onBeforeUnmount(() => {
  alive = false
  cancel()
  jerseyStage.set(null)
  destroy()
})
</script>

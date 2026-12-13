<template>
  <!-- Logo SEA Foundation : même animation que le préchargeur / footer de sea-foundation.
       Une barre se charge, puis la couleur monte du bas vers le haut et le logo « respire ». -->
  <div ref="root" class="sealogo" :class="{ 'is-loading': phase >= 1, 'is-filled': phase >= 2 }">
    <span class="sealogo__mark" role="img" aria-label="SEA Foundation">
      <img class="sealogo__base" src="/assets/brand/logo-sea-blanc.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">
      <img class="sealogo__color" src="/assets/brand/logo-sea-couleur-light.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">
    </span>
    <span class="sealogo__line" aria-hidden="true" />
  </div>
</template>

<script setup>
const LINE = 900 // durée de la barre (ms), comme le préchargeur
const root = ref(null)
const phase = ref(0) // 0 attente · 1 barre · 2 couleur
let io = null
let timer = 0

onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { phase.value = 2; return }
  io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return
    io.disconnect()
    phase.value = 1
    timer = setTimeout(() => { phase.value = 2 }, LINE)
  }, { threshold: 0.35 })
  io.observe(root.value)
})
onBeforeUnmount(() => { io?.disconnect(); clearTimeout(timer) })
</script>

<style scoped>
.sealogo {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: clamp(3rem, 8vh, 5rem) 1.5rem clamp(2.5rem, 6vh, 4rem);
  background: #fff;
}
.sealogo__mark {
  position: relative;
  display: block;
  width: min(8cm, 60vw);
  aspect-ratio: 1;
  isolation: isolate;
}
.sealogo__mark img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
/* logo « vide » : silhouette grise du logo blanc */
.sealogo__base {
  filter: brightness(0);
  opacity: 0.08;
}
/* la couleur monte du bas vers le haut */
.sealogo__color {
  clip-path: inset(100% 0 0);
  transition: clip-path 1.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.sealogo.is-filled .sealogo__color { clip-path: inset(0); }
.sealogo.is-filled .sealogo__mark { animation: sealogo-breathe 2.4s ease-in-out 1.2s 2; }

/* barre de chargement sous le logo */
.sealogo__line {
  position: relative;
  width: min(180px, 46vw);
  height: 1px;
  margin-top: 22px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.12);
  transition: opacity 0.3s ease;
}
.sealogo__line::after {
  content: '';
  position: absolute;
  inset: 0;
  background: #f5c400;
  transform: scaleX(0);
  transform-origin: left center;
}
.sealogo.is-loading .sealogo__line::after { animation: sealogo-line 0.9s cubic-bezier(0.65, 0, 0.35, 1) forwards; }
.sealogo.is-filled .sealogo__line { opacity: 0; }

@keyframes sealogo-line { to { transform: scaleX(1); } }
@keyframes sealogo-breathe {
  0%, 100% { filter: drop-shadow(0 0 0 rgba(245, 196, 0, 0)); }
  50% { filter: drop-shadow(0 0 18px rgba(245, 196, 0, 0.35)); }
}
@media (prefers-reduced-motion: reduce) {
  .sealogo__color { clip-path: inset(0); transition: none; }
  .sealogo__line { display: none; }
  .sealogo.is-filled .sealogo__mark { animation: none; }
}
</style>

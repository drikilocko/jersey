<template>
  <div>
    <SiteHeader />
    <HeroSection />
    <AboutSection />
    <ClientOnly>
      <JerseyCarousel />
      <template #fallback>
        <section id="section3" class="carousel-section" />
      </template>
    </ClientOnly>
    <GalleryFooter />
    <ProductStory />
  </div>
</template>

<script setup>
useSeoMeta({
  title: 'SEA Foundation',
  description: "SEA Foundation : l'excellence du football togolais, l'héritage des Éperviers.",
})

// Arrivée depuis le checkout avec une ancre (/#section3…) : on défile jusqu'à la section
const { scrollToId } = useScroll()
onMounted(() => {
  const h = location.hash
  if (!h) return
  setTimeout(() => scrollToId(h), 350)
})
</script>

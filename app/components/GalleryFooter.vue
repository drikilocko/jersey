<template>
  <div class="gallery-footer-bg">
    <section id="section4" class="section4">
      <div class="container" />
    </section>

    <section id="section7" class="section7-booking">
      <div class="container">
        <h2 id="booking-title" data-parallax="0.08"><FxText :text="t('booking-title')" effect="multi" /></h2>
        <p id="booking-text" data-parallax="0.04"><FxText :text="t('booking-text')" effect="multi" block /></p>
        <a href="#" class="btn-glass fx-sync" id="booking-btn"><FxText :text="t('booking-btn')" effect="swipe" trigger="hover" /></a>
      </div>
    </section>

    <ClientOnly>
      <GalleryCarousel />
      <template #fallback>
        <section id="section5" class="carousel-section gallery-carousel" />
      </template>
    </ClientOnly>

    <!-- Signature et logo côte à côte -->
    <div class="sign-row">
      <SignatureDraw />
      <SeaLogoFill />
    </div>
    <SiteFooter />
  </div>
</template>

<script setup>
const { t } = useLang()
</script>

<style scoped>
.sign-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(1.5rem, 5vw, 4.5rem);
  padding: clamp(2.25rem, 6vh, 3.75rem) 1.5rem clamp(4.5rem, 11vh, 7rem);
  background: #fff;
}
.sign-row :deep(.sig),
.sign-row :deep(.sealogo) { padding: 0; background: none; }
.sign-row :deep(.sig__svg) { width: min(440px, 46vw); }
.sign-row :deep(.sealogo__mark) { width: min(5.5cm, 30vw); }
@media (max-width: 600px) {
  .sign-row { gap: 1rem; padding-left: 1rem; padding-right: 1rem; }
  .sign-row :deep(.sig__svg) { width: 54vw; }
  .sign-row :deep(.sig__caption) { font-size: 0.5rem; letter-spacing: 2px; text-align: center; }
  .sign-row :deep(.sealogo__mark) { width: 30vw; }
  .sign-row :deep(.sealogo__line) { width: 24vw; margin-top: 12px; }
}
</style>

<template>
  <!-- Arc de progression sous un carrousel 3D -->
  <svg class="carousel-arc" viewBox="0 0 100 14" fill="none" aria-hidden="true">
    <path :d="ARC" stroke="currentColor" stroke-opacity="0.28" stroke-width="1" vector-effect="non-scaling-stroke" />
    <path
      ref="path"
      :d="ARC"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      vector-effect="non-scaling-stroke"
      pathLength="100"
      stroke-dasharray="50 200"
      stroke-dashoffset="0"
    />
  </svg>
</template>

<script setup>
const ARC = 'M1 13 Q50 -11 99 13'
const path = useTemplateRef('path')
defineExpose({ path })
</script>

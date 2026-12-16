<script setup>
const isMaintenance = !import.meta.dev
</script>

<template>
  <main v-if="isMaintenance" class="maintenance-screen"></main>
  <div v-else>
    <Preloader />
    <NuxtPage />
  </div>
</template>

<style scoped>
.maintenance-screen {
  position: fixed;
  inset: 0;
  background: #fff;
}
</style>

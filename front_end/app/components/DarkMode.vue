<template>
  <div>
    <button
    class="cursor-pointer"
    @click="toggleDarkMode">

    <!-- Render icons after client mount to avoid hydration mismatch -->
    <!-- Sun -->
    <svg v-if="mounted && isDarkMode" class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
    </svg>

    <!-- Moon -->
    <svg v-else-if="mounted && !isDarkMode" class="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
    </svg>

  </button>
  </div>
</template>

<script lang="ts" setup>

import { ref, onMounted } from 'vue'
import { useDarkMode } from '~/composables/useDarkMode'
const { isDarkMode, toggleDarkMode } = useDarkMode()
const mounted = ref(false)


onMounted(() => {
  mounted.value = true
})

</script>

<style>

</style>
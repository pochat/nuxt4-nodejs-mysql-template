<template>
  <div>
    <Onboarding />
  </div>
</template>

<script lang="ts" setup>

// Protect this page with auth middleware
definePageMeta({
  middleware: 'auth'
})

</script>

<style>

</style>
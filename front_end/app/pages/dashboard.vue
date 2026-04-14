
<template>
  <h1>Protected Dashboard</h1>
</template>


<script setup lang="ts">

definePageMeta({
  layout: 'protected',
  middleware: 'auth',
  requiresAuth: true
})

</script>

<template>
  <div>
    <h1>DB Test</h1>
    <pre>{{ data }}</pre>
  </div>
</template>

<script setup>
const { data } = await useFetch('/api/db-test')
</script>
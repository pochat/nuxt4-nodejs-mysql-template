<template>
  <div class="bg-gray-100 dark:bg-gray-950 text-white py-6 border-t border-gray-300 dark:border-gray-800">
    <div class="container mx-auto px-4 text-center">
      <p class="dark: text-gray-500">&copy; {{ currentYear }} All Student Records. All rights reserved.</p>
      <p class="text-gray-500 dark:text-gray-500">
        <NuxtLink :to="`/${locale}/legal/privacy`">{{ t('privacy_policy.title') }}</NuxtLink> | <NuxtLink :to="`/${locale}/legal/terms`">{{ t('terms_of_use.title') }}</NuxtLink></p>
    </div>
  </div>
</template>

<script lang="ts" setup>
const currentYear = new Date().getFullYear();

const { t, locale } = useI18n()

</script>


<style>

</style>
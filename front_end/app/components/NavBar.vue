<template>
  <div class="flex justify-between items-center border-b-2 border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-gray-900">

    <div>
      <NuxtLink to="/" class="flex items-center gap-2 p-6">
        <img src="/images/logos/all_student_records_logo.svg" alt="All Student Records Logo" class="w-12 h-12">
        <h1 class="font-bold">All Student Records.com</h1>
      </NuxtLink>
    </div>

    <NuxtLink :to="`/${locale}/blog`" class="cursor-pointer text-sky-800 dark:text-sky-600">
      Blog
    </NuxtLink>

      <div class="flex justify-end p-6 gap-2">

        <!-- Dark mode toggle button -->
        <DarkMode class="flex justify-center items-center" />
        
        <UButton
          :to="`/${locale}/signup`"
          class="cursor-pointer text-gray-100 dark:text-gray-200"
          icon="i-lucide-rocket"
          size="md" color="primary"
          variant="solid"
          >
          Sign Up
        </UButton>
    
        <UButton
          :to="`/${locale}/signin`"
          class="cursor-pointer dark:text-gray-200"
          icon="i-lucide-arrow-right"
          size="md" color="primary"
          variant="outline">
          Sign In
        </UButton>
    </div>

  </div>
</template>

<script lang="ts" setup>

const { locale } = useI18n();

</script>

<style>

</style>

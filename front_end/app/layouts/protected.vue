<template>
  <div class="flex h-screen overflow-hidden">
    <!-- Sidebar -->
     <div class="flex min-h-[90vh]">
        <aside
        :class="[sidebarCollapsed ? 'w-18' : 'w-54', 'h-screen', 'transition-all duration-300 bg-gray-100 dark:bg-gray-800 p-4 border-r border-gray-200 dark:border-gray-700 flex flex-col flex-shrink-0']"
        :style="{ minWidth: sidebarCollapsed ? '4.5rem' : '13.5rem' }"
      >

      <!-- Navigation links -->
        <div class="flex-1 overflow-y-auto mb-4">
          <nav class="flex flex-col gap-2">

            <!-- Dashboard link -->
            <NuxtLink :to="`/${locale}/dashboard`" class="flex items-center gap-3 py-2 px-2 rounded hover:bg-blue-100 dark:hover:bg-blue-900 text-sm" active-class="bg-blue-200 dark:bg-blue-700">
              <UIcon name="i-lucide-folder-lock" class="size-5" />
              <span v-if="!sidebarCollapsed">Dashboard</span>
            </NuxtLink>
            
            <!-- Official Transcripts link -->
            <NuxtLink :to="`/${locale}/officialtranscripts`" class="flex items-center gap-3 py-2 px-2 rounded hover:bg-blue-100 dark:hover:bg-blue-900 text-sm" active-class="bg-blue-200 dark:bg-blue-700">
              <UIcon name="i-lucide-circle-star" class="size-5" />
              <span v-if="!sidebarCollapsed">Official Transcripts</span>
            </NuxtLink>
          
          </nav>
        </div>
        <UserProfile />
      </aside>
     </div>

     <!-- Main Canvas -->
      <main class="flex-1 p-6 relative min-w-0">
        <div class="absolute top-4 right-4 z-10">
        </div>
        <NuxtPage />
      </main>

  </div>
</template>

<script lang="ts" setup>
const { initAuth } = useAuth();
const sidebarCollapsed = ref(false)
const { locale } = useI18n()

// Watch sidebar collapse to trigger resize for responsive components (e.g., tables)
watch(sidebarCollapsed, (val) => {
  // Delay slightly to allow CSS transition to finish
  setTimeout(() => {
    try {
      window.dispatchEvent(new Event('resize'))
    } catch (e) {
      // ignore
    }
  }, 350) // matches transition duration
})

onMounted(() => {
  initAuth()
})


</script>

<style>

</style>
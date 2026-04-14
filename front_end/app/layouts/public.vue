<template>
  <div class="min-h-screen flex flex-col justify-between dark:bg-gray-950">
    <div>
      <header>
        <NavBar />
      </header>
  
      <!-- Content -->
      <div>
        <NuxtPage />
      </div>
    </div>

    <!-- Footer -->
     <div>
       <footer>
         <Footer />
       </footer>
     </div>
  </div>
  <GDPRCookieConsent />
</template>

<script setup lang="ts">

</script>
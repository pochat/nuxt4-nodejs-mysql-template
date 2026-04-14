<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
    <div class="text-center">
      <div v-if="loading" class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
      <p v-if="loading" class="text-gray-600 dark:text-gray-300">Processing your login...</p>
      
      <div v-else-if="error" class="text-center">
        <h2 class="text-2xl font-semibold text-red-600 mb-2">Login Failed</h2>
        <p class="text-gray-600 dark:text-gray-300 mb-6">{{ error }}</p>
        <NuxtLink to="/signin" class="text-blue-600 hover:underline">Back to Sign In</NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const loading = ref(true);
const error = ref('');
const config = useRuntimeConfig();

onMounted(async () => {
  try {
    const token = route.query.token as string;
    if (!token) {
      error.value = 'No authentication token received.';
      loading.value = false;
      return;
    }

    // Store token
    localStorage.setItem('token', token);

    // Fetch user from backend
    const resp = await fetch(`${config.public.apiBase}/api/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!resp.ok) {
      // Clear token on failure
      localStorage.removeItem('token');
      const data = await resp.json().catch(() => ({}));
      error.value = data?.error || 'Failed to fetch user information.';
      loading.value = false;
      return;
    }

    const data = await resp.json();
    if (data?.user) {
      localStorage.setItem('user', JSON.stringify(data.user));
      // Redirect based on onboarding status
      if (data.user.onboardingComplete === 0) {
        await navigateTo('/onboarding');
      } else {
        await navigateTo('/dashboard');
      }
    } else {
      error.value = 'No user data returned.';
      loading.value = false;
    }
  } catch (err: any) {
    error.value = err.message || 'Authentication failed';
    loading.value = false;
  }
});
</script>
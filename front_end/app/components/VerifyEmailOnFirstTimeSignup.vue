<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
    <div class="w-full max-w-md">
      <div class="bg-white dark:bg-gray-800 shadow-md rounded-lg p-8">
        <!-- Title -->
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-4 text-center">
          Email Verification
        </h1>

        <!-- Loading state -->
        <div v-if="loading" class="text-center py-8">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p class="text-gray-600 dark:text-gray-300">Verifying your email...</p>
        </div>

        <!-- Success state -->
        <div v-else-if="verified" class="text-center py-8">
          <div class="mb-4">
            <svg class="w-16 h-16 text-green-500 mx-auto" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
          </div>
          <h2 class="text-2xl font-semibold text-green-600 mb-2">Email Verified!</h2>
          <p class="text-gray-600 dark:text-gray-300 mb-6">
            Your email has been verified successfully. You can now sign in to your account.
          </p>
          <NuxtLink 
            to="/signin" 
            class="inline-block bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-8 rounded-lg transition"
          >
            Go to Sign In
          </NuxtLink>
        </div>

        <!-- Error state -->
        <div v-else class="text-center py-8">
          <div class="mb-4">
            <svg class="w-16 h-16 text-red-500 mx-auto" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
            </svg>
          </div>
          <h2 class="text-2xl font-semibold text-red-600 mb-2">Verification Failed</h2>
          <p class="text-gray-600 dark:text-gray-300 mb-2">{{ errorMessage }}</p>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">
            The verification link may have expired or is invalid.
          </p>
          <NuxtLink 
            to="/signup" 
            class="inline-block bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-8 rounded-lg transition"
          >
            Sign Up Again
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Define reactive state variables
const loading = ref(true);
const verified = ref(false);
const errorMessage = ref('');

// Get runtime config to access API base URL
const config = useRuntimeConfig();
const apiBase = config.public.apiBase;

// Set page title for SEO
definePageMeta({
  title: 'Email Verification'
});

// Run verification on component mount
onMounted(async () => {
  try {
    // Get the verification token from URL query parameters (?token=xyz)
    const route = useRoute();
    const token = route.query.token as string;

    // Check if token exists in URL
    if (!token) {
      errorMessage.value = 'No verification token provided.';
      verified.value = false;
      loading.value = false;
      return;
    }

    // Make POST request to backend /api/auth/verify endpoint with the token
    const response = await fetch(`${apiBase}/api/auth/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ token })
    });

    // Parse JSON response from server
    const data = await response.json();

    // If response is not ok (status 200-299), verification failed
    if (!response.ok) {
      errorMessage.value = data.error || 'Verification failed. Please try again.';
      verified.value = false;
    } else {
      // Verification successful
      verified.value = true;
    }
  } catch (err) {
    // Catch any network or parsing errors
    errorMessage.value = 'An error occurred. Please try again.';
    verified.value = false;
    console.error('Verification error:', err);
  } finally {
    // Stop loading spinner in all cases
    loading.value = false;
  }
});
</script>

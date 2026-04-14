<template>
  <div>
  <form class="mt-6 flex flex-col gap-6 w-full max-w-sm mx-auto" @submit.prevent="onSignUp">
    <h2 class="text-3xl font-bold text-center text-gray-800 dark:text-white mb-2">Sign Up</h2>
    
    <!-- Google Sign Up -->
    <button
      type="button"
      class="w-full flex items-center justify-center gap-2 py-2 border border-gray-300 dark:border-gray-600 rounded-lg font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition cursor-pointer"
      @click="onSignUpWithGmail"
    >
      <svg class="w-5 h-5" viewBox="0 0 48 48"><g><path fill="#4285F4" d="M44.5 20H24v8.5h11.7C34.7 33.1 29.8 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c2.7 0 5.2.9 7.2 2.4l6.4-6.4C34.1 5.1 29.3 3 24 3 12.9 3 4 11.9 4 23s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.2-4z"/><path fill="#34A853" d="M6.3 14.7l6.6 4.8C14.3 16.1 18.7 13 24 13c2.7 0 5.2.9 7.2 2.4l6.4-6.4C34.1 5.1 29.3 3 24 3c-7.2 0-13.2 4.1-16.3 10.1z"/><path fill="#FBBC05" d="M24 44c5.8 0 10.7-2.1 14.3-5.7l-6.6-5.4C29.8 38 27 39 24 39c-5.7 0-10.5-3.7-12.2-8.8l-6.5 5C7.8 40.1 15.3 44 24 44z"/><path fill="#EA4335" d="M44.5 20H24v8.5h11.7c-1.1 3.1-4.1 5.5-7.7 5.5-4.7 0-8.5-3.8-8.5-8.5s3.8-8.5 8.5-8.5c2.7 0 5.2.9 7.2 2.4l6.4-6.4C34.1 5.1 29.3 3 24 3c-7.2 0-13.2 4.1-16.3 10.1z"/></g></svg>
      Sign up with Gmail
    </button>

    <!-- Microsoft Sign Up -->
    <button
      type="button"
      class="w-full flex items-center justify-center gap-2 py-2 border border-gray-300 dark:border-gray-600 rounded-lg font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition cursor-pointer"
      @click="onSignUpWithMicrosoft"
    >
      <svg class="w-5 h-5" viewBox="0 0 48 48">
        <path fill="#ff5722" d="M6 6h18v18H6z"/>
        <path fill="#4caf50" d="M26 6h16v18H26z"/>
        <path fill="#2196f3" d="M6 26h18v16H6z"/>
        <path fill="#ff9800" d="M26 26h16v16H26z"/>
      </svg>
      Sign up with Microsoft
    </button>

    <!-- Divider -->
    <div class="flex items-center my-2">
      <div class="flex-grow border-t border-gray-200 dark:border-gray-600"></div>
      <span class="mx-2 text-gray-400 dark:text-gray-500 text-xs">or</span>
      <div class="flex-grow border-t border-gray-200 dark:border-gray-600"></div>
    </div>

    <!-- First Name -->
    <div class="flex flex-col gap-2">
      <label for="firstName" class="text-sm font-medium text-gray-700 dark:text-gray-200">First Name</label>
      <input
        type="text"
        id="firstName"
        v-model="firstName"
        required
        class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
        placeholder="First Name"
      />
    </div>

    <!-- Last Name -->
    <div class="flex flex-col gap-2">
      <label for="lastName" class="text-sm font-medium text-gray-700 dark:text-gray-200">Last Name</label>
      <input
        type="text"
        id="lastName"
        v-model="lastName"
        required
        class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
        placeholder="Last Name"
      />
    </div>

    <!-- Email -->
    <div class="flex flex-col gap-2">
      <label for="email" class="text-sm font-medium text-gray-700 dark:text-gray-200">Email</label>
      <input
        type="email"
        id="email"
        v-model="email"
        required
        class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
        placeholder="you@email.com"
      />
    </div>

    <!-- Password -->
    <div class="flex flex-col gap-2">
      <label for="password" class="text-sm font-medium text-gray-700 dark:text-gray-200">Password</label>
      <input
        type="password"
        id="password"
        v-model="password"
        required
        class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
        placeholder="Create a password"
      />
    </div>
    <button
      type="submit"
      :disabled="isLoading"
      :class="{
        'w-full py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer': !isLoading,
        'w-full py-2 bg-blue-400 text-white rounded-lg font-semibold cursor-not-allowed': isLoading
      }"
    >
    {{ isLoading ? 'Setting up Account...' : 'Sign Up' }}
    </button>

    <!-- Success Modal -->
    <UModal v-model:open="success" title="Success">
      <template #content>
        <div class="p-6 text-center">
          <div v-if="isLoading" class="mb-4 flex justify-center">
            <div class="animate-spin w-12 h-12 border-4 border-blue-300 border-t-blue-600 rounded-full"></div>
          </div>
          <div v-else class="mb-4 flex justify-center">
            <div class="w-12 h-12 flex items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
              <svg class="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
            </div>
          </div>
          <p class="text-green-700 dark:text-green-400 text-lg font-semibold">{{ message }}</p>
        </div>
      </template>
    </UModal>

    <div v-if="error" class="mt-2 text-red-600 text-center text-sm">{{ error }}</div>
  </form>
  </div>
</template>

<script lang="ts" setup>
import { useAuth } from '~/composables/useAuth';

// Destructure the signUp function from the useAuth composable
const { signUp } = useAuth();

// Initialize reactive references for form fields and messages
const email = ref('');
const password = ref('');
const firstName = ref('');
const lastName = ref('');
const role = ref('');


// Modal and error handling logic for sign-up actions
const success = ref(false);
const error = ref('');
const message = ref('');
const isLoading = ref(false);

const { locale } = useI18n();
const config = useRuntimeConfig();

const onSignUp = async () => {
  error.value = '';
  isLoading.value = true;
  
  // Save email before starting request
  const userEmail = email.value;
  
  // Show modal immediately with loading state
  message.value = 'Setting up your account...';
  success.value = true;

  // Call the signUp function from the useAuth composable with the form data
  const result = await signUp(
    email.value,
    password.value,
    firstName.value,
    lastName.value,
    role.value
  );

  isLoading.value = false;

  if (result.success) {
    // Clear form fields on successful sign-up
    email.value = '';
    password.value = '';
    firstName.value = '';
    lastName.value = '';
    role.value = '';

    // Update modal message with final result
    message.value = `Check your email (${userEmail}) to verify your account and complete the onboarding process.`;
  } else {
    // Close modal and show error
    success.value = false;
    error.value = result.error || 'An error occurred during sign-up. Please try again.';
  }
}

const onSignUpWithGmail = () => {
  const config = useRuntimeConfig();
  window.location.href = `${config.public.apiBase}/api/auth/google`;
};


const onSignUpWithMicrosoft = () => {
  const loc = (locale && locale.value) ? locale.value : 'en';
  window.location.href = `${config.public.apiBase}/api/auth/microsoft?locale=${encodeURIComponent(loc)}`;
}

onMounted(() => {
  // Listen for Google sign in for completion
  window.addEventListener('googleSignIn', async (event: any) => {
    const { googleSignIn } = useAuth();
    const result = await googleSignIn(event.detail.token);

    if (result.success) {
      message.value = 'Google sign-up successful! Redirecting...';
      success.value = true;
      // Optionally, you can redirect the user or perform additional actions here
    } else {
      error.value = result.error || 'Google sign-up failed. Please try again.';
    }
  });

});


</script>

<style>

</style>
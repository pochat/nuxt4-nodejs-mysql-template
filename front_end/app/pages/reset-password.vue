<template>
  <div class="flex flex-col gap-6 w-full max-w-sm mx-auto py-8">
    <div class="text-center">
      <h2 class="text-3xl font-bold text-gray-800 dark:text-white mb-2">Reset Your Password</h2>
      <p class="text-sm text-gray-600 dark:text-gray-300">Enter your new password below</p>
    </div>

    <div v-if="tokenExpired" class="p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 rounded-lg">
      <p class="text-red-800 dark:text-red-200">
        <strong>Reset link expired.</strong> Please <NuxtLink :to="`/${locale}/login`" class="underline">request a new password reset</NuxtLink>.
      </p>
    </div>

    <form v-else class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <div class="flex flex-col gap-2">
        <label for="password" class="text-sm font-medium text-gray-700 dark:text-gray-200">New Password</label>
        <input
          id="password"
          v-model="password"
          type="password"
          required
          placeholder="••••••••"
          class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
        />
      </div>

      <div class="flex flex-col gap-2">
        <label for="confirmPassword" class="text-sm font-medium text-gray-700 dark:text-gray-200">Confirm Password</label>
        <input
          id="confirmPassword"
          v-model="confirmPassword"
          type="password"
          required
          placeholder="••••••••"
          class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
        />
      </div>

      <button
        type="submit"
        :disabled="loading"
        class="w-full py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-700 dark:hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ loading ? 'Resetting...' : 'Reset Password' }}
      </button>
    </form>

    <div v-if="message" class="p-4 bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-700 rounded-lg">
      <p class="text-green-800 dark:text-green-200">
        <strong>Success!</strong> Your password has been reset. <NuxtLink :to="`/${locale}/login`" class="underline">Sign in here</NuxtLink>.
      </p>
    </div>

    <div v-if="error" class="p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 rounded-lg">
      <p class="text-red-800 dark:text-red-200">{{ error }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, navigateTo } from '#app';
import { useI18n } from 'vue-i18n';

const { locale } = useI18n();

const route = useRoute();
const password = ref('');
const confirmPassword = ref('');
const message = ref('');
const error = ref('');
const loading = ref(false);
const tokenExpired = ref(false);

const config = useRuntimeConfig();

onMounted(() => {
  // Get token and email from URL query params
  const token = route.query.token as string;
  const email = route.query.email as string;

  if (!token || !email) {
    tokenExpired.value = true;
    error.value = 'Invalid reset link. Token or email is missing.';
  }
});

async function onSubmit() {
  error.value = '';
  message.value = '';

  // Validate passwords match
  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match.';
    return;
  }

  if (password.value.length < 6) {
    error.value = 'Password must be at least 6 characters long.';
    return;
  }

  loading.value = true;

  try {
    const token = route.query.token as string;
    const email = route.query.email as string;

    // The regex removes the training slash if it exists, ensuring the URL is correctly formed
    const res = await fetch(`${config.public.apiBase.replace(/\/$/, '')}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token,
        email,
        newPassword: password.value
      })
    });

    const data = await res.json();

    if (res.ok) {
      message.value = data.message || 'Password reset successfully!';
      password.value = '';
      confirmPassword.value = '';
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigateTo(`/${locale.value}/signin`);
      }, 2000);
    } else {
      error.value = data.error || 'Failed to reset password.';
      if (data.details && data.details.includes('expired')) {
        tokenExpired.value = true;
      }
    }
  } catch (e) {
    error.value = 'Network error. Please try again.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <form class="mt-6 flex flex-col gap-6 w-full max-w-sm mx-auto" @submit.prevent="onLogin">
    <h2 class="text-3xl font-bold text-center text-gray-800 dark:text-white mb-2">Sign In</h2>
    <button
      type="button"
      class="w-full flex items-center justify-center gap-2 py-2 cursor-pointer border border-gray-300 dark:border-gray-600 rounded-lg font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition"
      @click="onSignUpWithGmail"
    >
      <svg class="w-5 h-5" viewBox="0 0 48 48"><g><path fill="#4285F4" d="M44.5 20H24v8.5h11.7C34.7 33.1 29.8 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c2.7 0 5.2.9 7.2 2.4l6.4-6.4C34.1 5.1 29.3 3 24 3 12.9 3 4 11.9 4 23s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.2-4z"/><path fill="#34A853" d="M6.3 14.7l6.6 4.8C14.3 16.1 18.7 13 24 13c2.7 0 5.2.9 7.2 2.4l6.4-6.4C34.1 5.1 29.3 3 24 3c-7.2 0-13.2 4.1-16.3 10.1z"/><path fill="#FBBC05" d="M24 44c5.8 0 10.7-2.1 14.3-5.7l-6.6-5.4C29.8 38 27 39 24 39c-5.7 0-10.5-3.7-12.2-8.8l-6.5 5C7.8 40.1 15.3 44 24 44z"/><path fill="#EA4335" d="M44.5 20H24v8.5h11.7c-1.1 3.1-4.1 5.5-7.7 5.5-4.7 0-8.5-3.8-8.5-8.5s3.8-8.5 8.5-8.5c2.7 0 5.2.9 7.2 2.4l6.4-6.4C34.1 5.1 29.3 3 24 3c-7.2 0-13.2 4.1-16.3 10.1z"/></g></svg>
      Login with Gmail
    </button>
    <button
      type="button"
      class="w-full flex items-center justify-center gap-2 py-2 cursor-pointer border border-gray-300 dark:border-gray-600 rounded-lg font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition"
      @click="onSignUpWithMicrosoft"
    >
      <svg class="w-5 h-5" viewBox="0 0 48 48">
        <path fill="#ff5722" d="M6 6h18v18H6z"/>
        <path fill="#4caf50" d="M26 6h16v18H26z"/>
        <path fill="#2196f3" d="M6 26h18v16H6z"/>
        <path fill="#ff9800" d="M26 26h16v16H26z"/>
      </svg>
      Login with Microsoft
    </button>
    <div class="flex items-center my-2">
      <div class="flex-grow border-t border-gray-200 dark:border-gray-600"></div>
      <span class="mx-2 text-gray-400 dark:text-gray-500 text-xs">or</span>
      <div class="flex-grow border-t border-gray-200 dark:border-gray-600"></div>
    </div>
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
    <div class="flex flex-col gap-2">
      <label for="password" class="text-sm font-medium text-gray-700 dark:text-gray-200">Password</label>
      <input
        type="password"
        id="password"
        v-model="password"
        required
        class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
        placeholder="••••••••"
      />
      
      <!-- Visible Forgot Password trigger -->
      <div class="flex justify-end mt-1">
        <button
          type="button"
          class="text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          @click="onforgotPasswordModal"
          aria-label="Forgot password"
        >
          Forgot password?
        </button>
      </div>
    </div>

    <button
      type="submit"
      class="w-full py-2 bg-blue-600 cursor-pointer dark:bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-700 dark:hover:bg-blue-600 transition"
    >
      Sign In
    </button>
    <div v-if="message" class="mt-2 text-green-600 text-center text-sm">{{ message }}</div>
    <div v-if="error" class="mt-2 font-bold text-red-600 dark:text-red-400 text-center text-lg">{{ error }}</div>
  </form>

  <!-- Forgot Password Modal -->
  <UModal v-model:open="forgotPasswordModal" title="Reset Password">
    <template #content>
      <div class="p-6 flex flex-col gap-4 border border-gray-300 bg-white dark:bg-gray-800 dark:border-gray-600 rounded-lg">
        <div class="flex flex-col items-center mb-2">
          <div class="w-12 h-12 flex items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 mb-2">
            <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 11c0-1.657 1.343-3 3-3s3 1.343 3 3-1.343 3-3 3-3-1.343-3-3zm0 0V7m0 4v4m0 0c0 1.657-1.343 3-3 3s-3-1.343-3-3 1.343-3 3-3 3 1.343 3 3z"/></svg>
          </div>
          <h3 class="text-xl font-bold text-gray-800 dark:text-white mb-1">Reset your password</h3>
          <p class="text-sm text-gray-600 dark:text-gray-300 text-center">Enter your email address and we'll send you a reset link.</p>
        </div>

        <!-- Email input for password reset -->
        <UInput v-model="resetEmail" type="email" placeholder="Enter your email..." class="w-full border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition bg-white dark:bg-gray-700 dark:text-white" size="xl" />
          <UButton
            type="button"
            size="xl"
            :disabled="isSendingReset"
            :class="['w-full py-2 m-auto bg-blue-600 dark:bg-blue-500 text-white rounded-lg font-semibold flex justify-center items-center hover:bg-blue-700 dark:hover:bg-blue-600 transition mt-2', isSendingReset ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer']"
            @click="sendPasswordResetLink"
          >
            <span v-if="isSendingReset" class="flex items-center gap-2">
              <svg class="w-4 h-4 text-white animate-spin" viewBox="0 0 24 24" fill="none">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
              </svg>
              Sending...
            </span>
            <span v-else>Send Reset Link -></span>
          </UButton>

        <!-- Reset password messages -->
        <div v-if="resetMessage" class="text-yellow-300 dark:text-yellow-400 text-center text-sm mt-2">{{ resetMessage }}</div>
        <div v-if="resetError" class="font-bold text-red-600 text-center text-sm mt-2">{{ resetError }}</div>
        
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAuth } from '~/composables/useAuth';

const { locale } = useI18n();
const config = useRuntimeConfig();

// Destructure the signIn function from the useAuth composable
const { signIn } = useAuth();

// Initialize reactive references for form fields and messages
const email = ref('');
const password = ref('');
const firstName = ref('');
const lastName = ref('');


// Modal and error handling logic for sign-up actions
const success = ref(false);
const error = ref('');
const message = ref('');
const isLoading = ref(false);

// Reset password state
const forgotPasswordModal = ref(false);
const resetEmail = ref('');
const resetMessage = ref('');
const resetError = ref('');
const isSendingReset = ref(false);

const onLogin = async () => {
    const result = await signIn(
        email.value,
        password.value
    );

    isLoading.value = false;

    if (result.success) {
        message.value = `Welcome back! You have successfully signed in.`;
        error.value = '';

        // Don't add redirection here
        // let the auth middleware handle it
        // based on page meta
        
    } else {
        error.value = result.error || 'An error occurred during sign-in.';
        message.value = '';
    }
}


function onforgotPasswordModal() {
  resetEmail.value = '';
  resetMessage.value = '';
  resetError.value = '';
  forgotPasswordModal.value = true;
}

// Basic email format validation
function validateEmail(resetEmail: string): boolean {
  // Checks for text before/after '@' and a dot in the domain
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(resetEmail);
}

// Send password reset instructions to the provided email
async function sendPasswordResetLink() {
  resetMessage.value = '';
  resetError.value = '';
  if (isSendingReset.value) return;

  if (!validateEmail(resetEmail.value)) {
    resetError.value = 'Please enter a valid email address.';
    return;
  }
  
  if (!resetEmail.value) {
    resetError.value = 'Please enter your email address.';
    return;
  }

  isSendingReset.value = true;
  try {
    const res = await fetch(`${config.public.apiBase}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: resetEmail.value, locale: locale.value || 'en' })
    });
    
    const data = await res.json();
    
    if (res.ok) {
      resetMessage.value = data.message || 'If your email exists, a password reset link has been sent.';
      resetEmail.value = '';
      // Close modal after 2 seconds
      setTimeout(() => {
        forgotPasswordModal.value = false;
      }, 2000);
    } else {
      resetError.value = data.error || 'Failed to send reset instructions.';
    }
  } catch (e) {
    resetError.value = 'Network error. Please try again.';
  } finally {
    isSendingReset.value = false;
  }
}


const onSignUpWithMicrosoft = () => {
  const loc = (locale && locale.value) ? locale.value : 'en';
  window.location.href = `${config.public.apiBase}/api/auth/microsoft?locale=${encodeURIComponent(loc)}`;
}

const onSignUpWithGmail = () => {
  const loc = (locale && locale.value) ? locale.value : 'en';
  window.location.href = `${config.public.apiBase}/api/auth/google?locale=${encodeURIComponent(loc)}`;
};

const handleGoogleSignIn = async (event: any) => {
  const { googleSignIn } = useAuth();
  const result = await googleSignIn(event.detail.token);

  if (result.success) {
    message.value = 'Google sign-in successful! Redirecting...';
    success.value = true;
  } else {
    error.value = result.error || 'Google sign-in failed. Please try again.';
  }
};

onMounted(() => {
  window.addEventListener('googleSignIn', handleGoogleSignIn);
});

onUnmounted(() => {
  window.removeEventListener('googleSignIn', handleGoogleSignIn);
});
</script>



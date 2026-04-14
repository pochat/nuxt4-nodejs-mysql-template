<template>
  <div>
    <form class="flex flex-col gap-6 w-full max-w-sm mx-auto" @submit.prevent="onSubmit">
      <h2 class="text-3xl font-bold text-center text-gray-800 dark:text-white mb-2">Organization Setup</h2>
      
      <div class="flex flex-col gap-2">
        <label for="name" class="text-sm font-medium text-gray-700 dark:text-gray-200">Organization Name</label>
        <input
          type="text"
          id="name"
          v-model="orgData.name"
          required
          class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Your Company Name"
        />
      </div>

      <!-- Select Country -->
      <select name="country" id="country" v-model="orgData.country" required class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400">
        <option value="" disabled>Select your country</option>
        <option value="US">United States</option>
        <option value="CA">Canada</option>
        <option value="MX">Mexico</option>
        <option value="OTHER">Other</option>
        <!-- Add more countries as needed -->
      </select>

      <!-- State / Province Selection -->
       <div v-if="orgData.country === 'US' || orgData.country === 'CA' || orgData.country === 'MX'" class="flex flex-col gap-2">
        <select
        v-model="orgData.state_province"
        required
        class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 w-full"
        >
          <option value="" disabled>Select your state/province</option>
          <option v-for="state in orgData.country === 'US' ? usStates : orgData.country === 'CA' ? canadianProvinces : mexicanStates" :key="state" :value="state">{{ state }}</option>
        </select>
       </div>

      <!-- Other Countries -->
      <div class="flex flex-col gap-2" v-if="orgData.country === 'OTHER'">
        <label for="otherCountry" class="text-sm font-medium text-gray-700 dark:text-gray-200">Enter Your Country</label>
        <input type="text" id="otherCountry" v-model="otherCountryName" required placeholder="e.g., Italy, Spain, Japan" class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" />
      </div>

      <!-- Street Address -->
      <div class="flex flex-col gap-2">
        <label for="street" class="text-sm font-medium text-gray-700 dark:text-gray-200">Street Address</label>
        <input type="text" id="street" v-model="orgData.street_address" required class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" />
      </div>

      <!-- City -->
      <div class="flex flex-col gap-2">
        <label for="city" class="text-sm font-medium text-gray-700 dark:text-gray-200">City</label>
        <input type="text" id="city" v-model="orgData.city" required class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" />
      </div>

      <!-- State/Province -->
      <div class="flex flex-col gap-2" v-if="orgData.country !== 'US' && orgData.country !== 'CA' && orgData.country !== 'MX'">
        <label for="state" class="text-sm font-medium text-gray-700 dark:text-gray-200">State/Province</label>
        <input type="text" id="state" v-model="orgData.state_province" required class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" />
      </div>

      <!-- Postal Code -->
      <div class="flex flex-col gap-2">
        <label for="postal" class="text-sm font-medium text-gray-700 dark:text-gray-200">Postal Code</label>
        <input type="text" id="postal" v-model="orgData.postal_code" required class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" />
      </div>

      <!-- Website -->
      <div class="flex flex-col gap-2">
        <label for="website" class="text-sm font-medium text-gray-700 dark:text-gray-200">Website</label>
        <input type="text" id="website" v-model="orgData.website" required class="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" />
        <p class="text-gray-500 dark:text-gray-400">https://{{ orgData.website }}</p>

      </div>

      <button
        type="submit"
        :disabled="isLoading || !isClient"
        class="w-full py-2 bg-blue-600 cursor-pointer dark:bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-700 dark:hover:bg-blue-600 transition disabled:opacity-50"
      >
        {{ !isClient ? 'Loading...' : isLoading ? 'Setting up...' : 'Complete Setup' }}
      </button>

      <div v-if="error" class="text-red-600 text-center text-sm">{{ error }}</div>
      <div v-if="message" class="text-green-600 text-center text-sm">{{ message }}</div>
    </form>
  </div>
</template>

<script setup lang="ts">

const { user, token } = useAuth()
const config = useRuntimeConfig()
const isClient = ref(false)

onMounted(() => {
  isClient.value = true
})

const orgData = ref({
  name: '',
  country: '',
  street_address: '',
  city: '',
  state_province: '',
  postal_code: '',
  website: ''
})

const otherCountryName = ref('')

// Canadian provinces list
const canadianProvinces = [
  'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador',
  'Nova Scotia', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan', 'Northwest Territories',
  'Nunavut', 'Yukon'
]

// US states list (including District of Columbia)
const usStates = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
  'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
  'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri',
  'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
  'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island',
  'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
  'West Virginia', 'Wisconsin', 'Wyoming', 'District of Columbia'
]

// Mexican states list
const mexicanStates = [
  'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua', 'Ciudad de México', 'Coahuila', 'Colima', 'Durango', 'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'México', 'Michoacán', 'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas'
]

const isLoading = ref(false)
const error = ref('')
const message = ref('')

const onSubmit = async () => {
  error.value = ''
  isLoading.value = true

  try {
    // Ensure we're on the client side
    if (!isClient.value) {
      error.value = 'Please wait for the page to fully load'
      isLoading.value = false
      return
    }

    // Get token from localStorage
    const storedToken = localStorage.getItem('token')
    
    if (!storedToken) {
      error.value = 'Session expired. Please sign in again.'
      isLoading.value = false
      await navigateTo('/signin')
      return
    }

    // console.log('Token found:', storedToken.substring(0, 20) + '...')

    // Verify token is a valid string (not empty or malformed)
    if (typeof storedToken !== 'string' || storedToken.length === 0) {
      error.value = 'Invalid session token. Please sign in again.'
      isLoading.value = false
      await navigateTo('/signin')
      return
    }

    // If user selected "OTHER", use the entered country name
    const submitData = { ...orgData.value }
    if (submitData.country === 'OTHER' && otherCountryName.value) {
      submitData.country = otherCountryName.value
    } else if (submitData.country === 'OTHER' && !otherCountryName.value) {
      error.value = 'Please enter your country name'
      isLoading.value = false
      return
    }

    // Ensure website always starts with https://
    if (!submitData.website.startsWith('https://')) {
      submitData.website = `https://${submitData.website}`
    }

    // Step 1: Create organization
    const orgResponse = await fetch(`${config.public.apiBase}/api/organization`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(submitData)
    })

    const orgResult = await orgResponse.json()

    if (!orgResponse.ok) {
      error.value = orgResult.error || 'Failed to create organization'
      isLoading.value = false
      return
    }

    // console.log('Organization created:', orgResult.organizationId)

    // Step 2: Link user to organization
    const linkResponse = await fetch(`${config.public.apiBase}/api/users/organization`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${storedToken}`
      },
      body: JSON.stringify({ organizationId: orgResult.organizationId })
    })

    const linkResult = await linkResponse.json()

    if (!linkResponse.ok) {
      console.error('Link organization error:', linkResult)
      error.value = linkResult.error || 'Failed to link organization'
      isLoading.value = false
      return
    }

    // console.log('Organization linked successfully')
    message.value = 'Organization setup complete!'
    isLoading.value = false
    
    // Redirect to dashboard
    await navigateTo('/dashboard')
  } catch (err: any) {
    console.error('Onboarding error:', err)
    error.value = err.message || 'An error occurred'
    isLoading.value = false
  }
}
</script>
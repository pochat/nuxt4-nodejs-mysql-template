<template>
  <div>
    <h1>Mario Testz</h1>

    <UButton
      class="cursor-pointer"
      @click="sendInfo">Send info
    </UButton>

    <DarkMode />

    <!-- people -->
    <div>
      <div v-if="pending">Loading...</div>
      <div v-if="error">Error: {{ error.message }}</div>
  
      <ul v-if="data?.rows">
        <li v-for="(person, index) in data.rows" :key="index">
          <p class="text-2xl">
              First Name: <span class="font-bold">{{ person.first_name }}</span>, Last Name: <span class="font-bold">{{ person.last_name }}</span>
          </p>
        </li>
      </ul>
    </div>

    <!-- Organizations -->
    <div class="mt-6">
      <hr>
      <h2 class="text-2xl">Organizations</h2>
      <div v-if="orgPending">Loading...</div>
      <div v-if="orgError">Error: {{ orgError.message }}</div>
  
      <ul v-if="orgData?.rows">
        <li v-for="(org, index) in orgData.rows" :key="index">
          <p class="text-2xl">
              Organization Name: <span class="font-bold">{{ org.name }}</span>, Country: <span class="font-bold">{{ org.country }}</span>
          </p>
        </li>
      </ul>
    </div>

  </div>

</template>

<script setup>

const { data, pending, error } = await useFetch('http://localhost:3001/api/mario')

const { data: orgData, pending: orgPending, error: orgError, refresh: refreshOrgs } = await useFetch('http://localhost:3001/api/mario/selectorg')

async function sendInfo() {
  try {
    await fetch('http://localhost:3001/api/mario/postorgnuxt', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: 'Microsoft',
        country: 'USA',
        street_address: '123 Main St',
        city: 'Seattle',
        state_province: 'Washington',
        postal_code: '12345',
        website: 'www.microsoft.com'
      })
    })
    await refreshOrgs()
  } catch (error) {
    console.error('Error sending info:', error);
  }
}

</script>
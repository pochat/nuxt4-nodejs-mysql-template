<template>
    <div @click="openAccountInformation" class="cursor-pointer flex flex-col items-start">
        <!-- User name -->
        <p class="text-sm font-medium text-gray-700 dark:text-gray-200">{{ user?.first_name }} {{ user?.last_name }}</p>
        <p class="text-sm text-gray-500 dark:text-gray-400 ">{{ user?.email }}</p>
        <p class="text-sm text-gray-500 dark:text-gray-400">{{ user?.organization.name }}</p>
        <p class="text-sm text-gray-500 dark:text-gray-400">{{ user?.role }}</p>

        <!-- Show logout button if logged in -->
        <button
            v-if="isLoggedIn"
            @click="handleLogout"
            class="cursor-pointer
            text-sm text-gray-600
            hover:text-gray-800
            dark:text-gray-400
            dark:hover:text-gray-200
            bg-red-900/60
            rounded
            mt-2
            pt-1
            pb-1
            px-3
            ">
            Logout
        </button>

        <UModal
        class="p-4"
            v-model:open="accountInformationModalOpen"
            title="Account Information"
            :closable="true"
            :ui="{ content: 'w-[90vw] max-w-[1000px]' }
            ">
            <template #content>
                <AccountInfoMain />
            </template>
        </UModal>

    </div>
</template>

<script setup lang="ts">
const { isLoggedIn, logout, initAuth, user } = useAuth() as { isLoggedIn: Ref<boolean>, logout: () => void, initAuth: () => void, user: Ref<{ first_name: string, last_name: string, email: string, role: string, organization: { name: string } } | null> }

const accountInformationModalOpen = ref(false)

function openAccountInformation() {
    accountInformationModalOpen.value = true
}

const handleLogout = () => {
  logout()  // Clear token and state
  navigateTo('/')  // Redirect to signin
}

onMounted(() => {
    initAuth()
})
</script>
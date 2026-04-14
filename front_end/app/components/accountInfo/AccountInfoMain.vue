<template>

  <div>
    <div class="mb-10">
        <h2 class="text-lg font-semibold">Account Information</h2>
        <p class="text-gray-500 dark:text-gray-400">Review your account details:</p>
    </div>

    <div class="mb-4">
        <p class="text-sm text-gray-500 dark:text-gray-400">Email:</p>
        <p>{{ user?.email }}</p>
    </div>
    <div class="mb-4">
        <p class="text-sm text-gray-500 dark:text-gray-400">Name:</p>
        <p>{{ user?.first_name }} {{ user?.last_name }}</p>
    </div>
    <div class="mb-4">
        <p class="text-sm text-gray-500 dark:text-gray-400">Role:</p>
        <UBadge color="neutral" variant="outline">{{ user?.role }}</UBadge>

    </div>
    <div class="mb-4">
        <p class="text-sm text-gray-500 dark:text-gray-400">Joined At:</p>
        <p>{{ formattedJoinedAt }}</p>
    </div>
    <div class="mb-4">
        <p class="text-sm text-gray-500 dark:text-gray-400">Organization:</p>
        <p>{{ user?.organization?.name }}</p>
        <p>{{ user?.organization?.street_address }}, {{ user?.organization?.city }}, {{ user?.organization?.state_province }}, {{ user?.organization?.country }}, {{ user?.organization?.postal_code }}</p>
    </div>
    <div class="mb-4">
        <p class="text-sm text-gray-500 dark:text-gray-400">Website:</p>
        <p>{{ user?.organization?.website }}</p>
    </div>

  </div>

</template>

<script lang="ts" setup>

const { isLoggedIn, logout, initAuth, user } = useAuth() as { isLoggedIn: Ref<boolean>, logout: () => void, initAuth: () => void, user: Ref<{ first_name: string, last_name: string, email: string, role: string, organization: { name: string, street_address: string, city: string, state_province: string, country: string, postal_code: string, website: string, createdAt: string } } | null> }

const formattedJoinedAt = computed(() => {
    if (!user.value?.organization?.createdAt) return '-';
    const date = new Date(user.value.organization.createdAt);
    if (isNaN(date.getTime())) return user.value.organization.createdAt;
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZoneName: 'short'
    });
});


onMounted(() => {
    initAuth()
})

</script>

<style>

</style>
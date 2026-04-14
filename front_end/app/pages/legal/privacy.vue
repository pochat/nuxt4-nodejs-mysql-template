<template>
  <div class="container mx-auto px-4 py-12 max-w-3xl">
    <h1 class="text-4xl font-bold mb-8 text-gray-800 dark:text-gray-100">Privacy Policy</h1>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('privacy_policy.introduction') }}</h2>
      <p class="text-gray-700 dark:text-gray-300">{{ t('privacy_policy.introduction') }}</p>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('privacy_policy.informationWeCollectTitle') }}</h2>
      <ul class="list-disc pl-6 text-gray-700 dark:text-gray-300">
        <li>{{ t('privacy_policy.informationWeCollectText[0]') }}</li>
        <li>{{ t('privacy_policy.informationWeCollectText[1]') }}</li>
        <li>{{ t('privacy_policy.informationWeCollectText[2]') }}</li>
      </ul>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('privacy_policy.HowWeUseInformationTitle') }}</h2>
      <ul class="list-disc pl-6 text-gray-700 dark:text-gray-300">
        <li>{{ t('privacy_policy.HowWeUseInformationText[0]') }}</li>
        <li>{{ t('privacy_policy.HowWeUseInformationText[1]') }}</li>
        <li>{{ t('privacy_policy.HowWeUseInformationText[2]') }}</li>
        <li>{{ t('privacy_policy.HowWeUseInformationText[3]') }}</li>
      </ul>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('privacy_policy.dataSharingDisclosureTitle') }}</h2>
      <ul class="list-disc pl-6 text-gray-700 dark:text-gray-300">
        <li>{{ t('privacy_policy.dataSharingDisclosureText[0]') }}</li>
        <li>{{ t('privacy_policy.dataSharingDisclosureText[1]') }}</li>
        <li>{{ t('privacy_policy.dataSharingDisclosureText[2]') }}</li>
      </ul>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('privacy_policy.dataSecurityTitle') }}</h2>
      <p class="text-gray-700 dark:text-gray-300">{{ t('privacy_policy.dataSecurityText') }}</p>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('privacy_policy.yourRightsTitle') }}</h2>
      <ul class="list-disc pl-6 text-gray-700 dark:text-gray-300">
        <li>{{ t('privacy_policy.yourRightsText[0]') }}</li>
        <li>{{ t('privacy_policy.yourRightsText[1]') }}</li>
        <li>{{ t('privacy_policy.yourRightsText[2]') }}</li>
      </ul>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('privacy_policy.changesToPolicyTitle') }}</h2>
      <p class="text-gray-700 dark:text-gray-300">{{ t('privacy_policy.changesToPolicyText') }}</p>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('privacy_policy.contactUsTitle') }}</h2>
      <p class="text-gray-700 dark:text-gray-300">{{ t('privacy_policy.contactUsText') }}</p>
    </section>
  </div>
</template>

<script setup>

const { t } = useI18n()

</script>

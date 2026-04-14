<template>
  <div class="container mx-auto px-4 py-12 max-w-3xl">
    <h1 class="text-4xl font-bold mb-8 text-gray-800 dark:text-gray-100">{{ t('terms_of_use.title') }}</h1>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('terms_of_use.acceptanceofTermsTitle') }}</h2>
      <p class="text-gray-700 dark:text-gray-300">{{ t('terms_of_use.acceptanceOfTermsText') }}</p>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('terms_of_use.serviceDescriptionTitle') }}</h2>
      <p class="text-gray-700 dark:text-gray-300">{{ t('terms_of_use.serviceDescriptionText') }}</p>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('terms_of_use.userResponsibilitiesTitle') }}</h2>
      <ul class="list-disc pl-6 text-gray-700 dark:text-gray-300">
        <li>{{ t('terms_of_use.userResponsibilitiesText[0]') }}</li>
        <li>{{ t('terms_of_use.userResponsibilitiesText[1]') }}</li>
        <li>{{ t('terms_of_use.userResponsibilitiesText[2]') }}</li>
      </ul>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('terms_of_use.plansAndPricingTitle') }}</h2>
      <ul class="list-disc pl-6 text-gray-700 dark:text-gray-300">
        <li>{{ t('terms_of_use.plansAndPricingText[0]') }}</li>
        <li>{{ t('terms_of_use.plansAndPricingText[1]') }}</li>
    </ul>
</section>
<section class="mb-6">
    <h2 class="text-2xl font-semibold mb-2">{{ t('terms_of_use.cancellationTitle') }}</h2>
    <ul class="list-disc pl-6 text-gray-700 dark:text-gray-300">
        <li>{{ t('terms_of_use.cancellationText[0]') }}</li>
        <li>{{ t('terms_of_use.cancellationText[1]') }}</li>
      </ul>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('terms_of_use.intellectualPropertyTitle') }}</h2>
      <p class="text-gray-700 dark:text-gray-300">{{ t('terms_of_use.intellectualPropertyText') }}</p>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('terms_of_use.limitationOfLiabilityTitle') }}</h2>
      <p class="text-gray-700 dark:text-gray-300">{{ t('terms_of_use.limitationOfLiabilityText') }}</p>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('terms_of_use.changesToTermsTitle') }}</h2>
      <p class="text-gray-700 dark:text-gray-300">{{ t('terms_of_use.changesToTermsText') }}</p>
    </section>
    <section class="mb-6">
      <h2 class="text-2xl font-semibold mb-2">{{ t('terms_of_use.contactUsTitle') }}</h2>
      <p class="text-gray-700 dark:text-gray-300">{{ t('terms_of_use.contactUsText') }}</p>
    </section>
  </div>
</template>

<script setup>

const { t } = useI18n()

</script>

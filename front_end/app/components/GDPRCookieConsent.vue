<template>
	<div>
		<div v-if="showBanner" id="cookie-consent-banner" class="fixed bottom-0 left-0 right-0 bg-gray-200 dark:bg-gray-800  text-gray-800 dark:text-white p-4 shadow-lg z-50">
			<div class="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center gap-4">
				<div class="flex-1 text-sm text-gray-800 dark:text-gray-200">
					<strong class="block mb-2">{{ t('cookies.cookieTitle') }}</strong>
					<div class="text-gray-700 dark:text-gray-300">{{ t('cookies.cookieMessage') }}</div>
				</div>

				<div class="flex flex-col sm:flex-row items-center gap-2">
					<UButton @click="acceptAll" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded cursor-pointer">
						{{ t('cookies.acceptAll') }}
					</UButton>

					<UButton @click="acceptSome" class="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded cursor-pointer">
						{{ t('cookies.acceptSelection') }}
					</UButton>

					<UButton @click="rejectAll" class="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded cursor-pointer">
						{{ t('cookies.rejectAll') }}
					</UButton>
				</div>
			</div>

			<div class="max-w-6xl mx-auto mt-3 px-2">
				<div class="flex flex-wrap gap-4 items-center">
					<label class="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200 cursor-pointer">
						<input type="checkbox" v-model="necessary" disabled class="w-4 h-4 cursor-pointer" />
						{{ t('cookies.necessary') }}
					</label>

					<label class="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200 cursor-pointer">
						<input type="checkbox" v-model="analytics" class="w-4 h-4 cursor-pointer" />
						{{ t('cookies.analytics') }}
					</label>

					<label class="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200 cursor-pointer">
						<input type="checkbox" v-model="preferences" class="w-4 h-4 cursor-pointer" />
						{{ t('cookies.preferences') }}
					</label>

					<label class="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200 cursor-pointer">
						<input type="checkbox" v-model="marketing" class="w-4 h-4" />
						{{ t('cookies.marketing') }}
					</label>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const config = useRuntimeConfig()

const showBanner = ref(false)

// Consent checkbox state
const necessary = ref(true)
const analytics = ref(true)
const preferences = ref(true)
const marketing = ref(false)

const acceptAll = () => {
	setConsent({ necessary: true, analytics: true, preferences: true, marketing: true })
	hideBanner()
}

const acceptSome = () => {
	setConsent({ necessary: necessary.value, analytics: analytics.value, preferences: preferences.value, marketing: marketing.value })
	hideBanner()
}

const rejectAll = () => {
	setConsent({ necessary: false, analytics: false, preferences: false, marketing: false })
	hideBanner()
}

const setConsent = (consent: { necessary: boolean; analytics: boolean; preferences: boolean; marketing: boolean }) => {
	const consentMode = {
		functionality_storage: consent.necessary ? 'granted' : 'denied',
		security_storage: consent.necessary ? 'granted' : 'denied',
		ad_storage: consent.marketing ? 'granted' : 'denied',
		analytics_storage: consent.analytics ? 'granted' : 'denied',
		personalization_storage: consent.preferences ? 'granted' : 'denied'
	}

	// Save to localStorage so the banner doesn't show again
	try {
		localStorage.setItem('consentMode', JSON.stringify(consentMode))
	} catch (e) {
		console.warn('Failed to save consentMode to localStorage', e)
	}

	// Update Google Consent Mode (gtag) if available and push to dataLayer for GTM
	if (typeof window !== 'undefined') {
		const w = window as any
		try {
			if (typeof w.gtag === 'function') {
				// gtag expects keys like 'ad_storage' and 'analytics_storage'
				w.gtag('consent', 'update', consentMode)
			}
		} catch (e) {
			console.warn('Error calling gtag consent update', e)
		}

		// Push to dataLayer for GTM listeners
		try {
			w.dataLayer = w.dataLayer || []
			w.dataLayer.push({ event: 'consent_update', consent: consentMode })
		} catch (e) {
			console.warn('Error pushing consent to dataLayer', e)
		}
	}

	console.log('Consent saved and propagated:', consentMode)
}

const hideBanner = () => {
	showBanner.value = false
}

onMounted(() => {
	try {
		const stored = localStorage.getItem('consentMode')
		// console.log('Environment:', import.meta.env);
		// console.log("stored: " + stored);
		
		// Show banner if no consent stored. In development, show anyway for testing.
		if (!stored) {
			showBanner.value = true
		} else {
			showBanner.value = false
		}
	} catch (e) {
		// If localStorage is unavailable, show the banner
		showBanner.value = true
	}
})
</script>

<style scoped>
#cookie-consent-banner {
	backdrop-filter: blur(4px);
}

@media (min-width: 768px) {
	#cookie-consent-banner .max-w-6xl { padding-left: 12px; padding-right: 12px }
}
</style>


<template>
	<main class="prose max-w-3xl mx-auto py-8">
		<!-- Render post content only if the post was found -->
		<div v-if="post">
			<h1>{{ post.title }}</h1>
			<p class="text-sm text-gray-600">{{ post.description }}</p>
			<!-- Format date safely and show author; use optional chaining since both are optional -->
			<p class="text-xs text-gray-500">{{ formatDate(post.meta?.date) }} — {{ post.meta?.author }}</p>
			<!-- Renders the markdown body of the post -->
			<ContentRenderer :value="post" />
		</div>
		<!-- Fallback message when no matching post is found -->
		<div v-else>
			<p>Post not found.</p>
		</div>
	</main>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

definePageMeta({
    layout: 'public',
})

// Type definition for a blog post, matching the shape returned by queryCollection
interface Post {
	id: string
	title: string
	description: string
	body?: any
	meta: {
		key?: string
		slug?: string
		category?: string
		blogHeroImage?: string
		date?: string
		author?: string
	}
}

// Get current route to read the slug param from the URL
const route = useRoute()

// Get the current locale from vue-i18n, defaulting to 'en' if unavailable
const { locale } = useI18n()
const localeCode = locale.value || 'en'

// Normalize slug — route params can be a string or an array, so always take the first value
const slug = Array.isArray(route.params.slug) ? route.params.slug[0] : route.params.slug

// Maps short locale codes to full BCP 47 locale strings for Intl.DateTimeFormat
const localeMap: Record<string, string> = {
	en: 'en-US',
	fr: 'fr-FR',
	es: 'es-MX',
}

// Formats an optional date string into a human-readable localized date
// Accepts undefined safely so it works with optional meta.date fields
const formatDate = (dateString: string | undefined): string => {
	if (!dateString) return ''
	try {
		const date = new Date(dateString)

		// Guard against invalid date values (e.g. malformed strings)
		if (isNaN(date.getTime())) return dateString

		// Look up the full locale string, falling back to the raw locale code
		const dateLocale: Intl.LocalesArgument = localeMap[localeCode] ?? localeCode

		return date.toLocaleDateString(dateLocale, {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
		})
	} catch (e) {
		return dateString
	}
}

// Fetches the single blog post matching the current locale and URL slug
const { data: post } = useAsyncData<Post | null>(`blog-post-${localeCode}-${String(slug)}`, async () => {
	try {
		// Fetch all posts from the 'blog' content collection
		const allPosts = await queryCollection('blog').all()

		// Find the post where both the locale and slug match
		const foundPost = (allPosts as Post[]).find((post: any) => {
			// Check that the post id contains the current locale path segment (e.g. /en/)
			const matchesLocale = post.id?.includes(`/${localeCode}/`)

			// Extract the filename from the id and strip the .md extension to get the slug
			const postSlug = post.id?.split('/').pop()?.replace('.md', '')
			const matchesSlug = postSlug === String(slug)

			return matchesLocale && matchesSlug
		})

		// Return the found post or null if nothing matched
		return (foundPost as Post) || null
	} catch (e) {
		console.error('Error fetching blog post:', e)
		return null
	}
})
</script>

<style scoped>
</style>
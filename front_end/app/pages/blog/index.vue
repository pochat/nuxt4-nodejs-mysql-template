<template>
	<section class="prose max-w-3xl mx-auto py-8">
		<h1>Blog</h1>
		<!-- Render list only if posts exist and are non-empty -->
		<ul v-if="posts && posts.length > 0">
			<li v-for="post in posts" :key="post.id" class="mb-6">
				<!-- Link to the individual blog post page using locale + extracted slug -->
				<NuxtLink :to="`/${localeCode}/blog/${extractSlugFromId(post.id)}`" class="no-underline">
					<h2 class="text-xl font-semibold">{{ post.title }}</h2>
					<p class="text-sm text-gray-600">{{ post.description }}</p>
					<!-- Format date safely and show author; use optional chaining since both are optional -->
					<p class="text-xs text-gray-500">{{ formatDate(post.meta?.date) }} — {{ post.meta?.author }}</p>
				</NuxtLink>
			</li>
		</ul>
		<!-- Fallback message when no posts are available -->
		<p v-else class="text-gray-500">No blog posts found.</p>
	</section>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

definePageMeta({
    layout: 'public',
})

// Type definition for a blog post, matching the shape returned by queryCollection
interface Post {
	id: string
	title: string
	description: string
	meta: {
		key?: string
		slug?: string
		category?: string
		blogHeroImage?: string
		date?: string
		author?: string
	}
}

// Get the current locale from vue-i18n, defaulting to 'en' if unavailable
const { locale } = useI18n()
const localeCode = locale.value || 'en'

// Extracts the slug from a post id like 'blog/blog/en/my-post.md' → 'my-post'
const extractSlugFromId = (id: string) => {
	const filename = id.split('/').pop() || ''
	return filename.replace('.md', '')
}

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
		if (isNaN(date.getTime())) {
			console.warn('Invalid date:', dateString)
			return dateString
		}

		// Look up the full locale string, falling back to the raw locale code
		const dateLocale: Intl.LocalesArgument = localeMap[localeCode] ?? localeCode

		return date.toLocaleDateString(dateLocale, {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
		})
	} catch (e) {
		console.warn('Date parsing error:', e, dateString)
		return dateString
	}
}

// Fetches and prepares the blog post list for the current locale
const { data: posts } = useAsyncData<Post[]>(`blog-list-${localeCode}`, async () => {
	try {
		// Fetch all posts from the 'blog' content collection
		const allBlogPosts = await queryCollection('blog').all()

		// Keep only posts that belong to the current locale,
		// matched either by id path segment (e.g. /en/) or meta.key
		const filteredPosts = (allBlogPosts as Post[]).filter((post: any) =>
			post.id?.includes(`/${localeCode}/`) || post.meta?.key === localeCode
		)

		// Sort posts by date descending so the most recent appears first
		const sortedPosts = filteredPosts.sort((a, b) => {
			const dateA = a.meta?.date ? new Date(a.meta.date).getTime() : 0
			const dateB = b.meta?.date ? new Date(b.meta.date).getTime() : 0
			return dateB - dateA
		})

		return sortedPosts
	} catch (e) {
		console.error('Error fetching blog posts:', e)
		return []
	}
})
</script>


<style scoped>
</style>
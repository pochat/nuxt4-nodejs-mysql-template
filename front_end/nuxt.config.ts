import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: true,

  modules: [
    '@nuxt/ui',
    '@nuxtjs/i18n',
    '@nuxt/content'
  ],

  // Nuxt UI Icons
  icon: {
    provider: 'server',
    localApiEndpoint: '/_nuxt_icon',
  },

  runtimeConfig: {
    public: {
      apiBase: 'http://localhost:3001',
      gtmContainerId: "GTM-5KS7Q4HG" // Google Tag manager plugin
    }
  },

  
  
  i18n: {
    customRoutes: "config",
    baseUrl: "https://www.allstudentrecords.com",
    // directory where your locale files live (relative to project root)
    langDir: './', // 🔥 THIS FIXES IT

    locales: [
      {
        code: "en",
        iso: "en-US",
        name: "English (US)",
        file: "en-us.json",  // Correct path
      },
      {
        code: "es",
        iso: "en-MX",
        name: "Spanish (MX)",
        file: "es-mx.json",  // Correct path
      },
      {
        code: "fr",
        iso: "fr-fr",
        name: "French (Fr)",
        file: "fr-fr.json",  // Correct path
      },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: "i18n_redirected",
      redirectOn: "root",
    },
    defaultLocale: 'en',
    strategy: "prefix",
  },

  devtools: { enabled: true },
  css: ['./app/assets/css/main.css'],
  vite: {
    plugins: [
      tailwindcss(),
    ]
  },

  nitro: {
    preset: 'node-server'
  }
})
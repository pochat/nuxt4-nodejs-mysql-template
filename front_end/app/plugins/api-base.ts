export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  
  // Use Vite's built-in PROD flag to detect environment
  if (import.meta.env.PROD) {
    // Production
    config.public.apiBase = 'https://allstudentrecords.com'
  } else {
    // Development
    config.public.apiBase = 'http://localhost:3001'
  }
})

export default defineNuxtRouteMiddleware((to, from) => {
  // Check if this page requires authentication
  if ((to.meta as any).requiresAuth) {
    // Only run on client side (browser)
    if (typeof localStorage === 'undefined') return
    
    // Check token directly from localStorage (don't rely on composable state)
    const token = localStorage.getItem('token')

    // If no token, redirect to signin
    if (!token) {
      const router = useRouter()
      const locale = router.currentRoute.value.params.locale || 'en'
      return navigateTo(`/${locale}/signin`)
    }
    // If token exists, allow access (middleware passes)
  }
})
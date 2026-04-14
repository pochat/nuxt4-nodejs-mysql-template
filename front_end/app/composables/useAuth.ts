// A composable is just a JavaScript function that:
// Stores auth state (like: am I logged in? what's my user info?)
// Stores the JWT token in localStorage (browser memory that persists)
// Has functions to call your backend endpoints (signup, signin)
// Think of it like a little "brain" that manages login/logout for your whole app.

export const useAuth = () => {
    const token = ref<string | null>(null) // initial value in parenthesis
    const isLoggedIn = ref(false)
    const user = ref(null)

    const config = useRuntimeConfig()

    const signUp = async (email: string, password: string, first_name: string, last_name: string, role: string) => {
        try {
            // Call the backend signup endpoint
            const response = await fetch(`${config.public.apiBase}/api/auth/signup`, {
                method: 'POST',  // HTTP POST request
                headers: { 'Content-Type': 'application/json' },  // Tell backend we're sending JSON
                body: JSON.stringify({ email, password, first_name, last_name, role })  // Convert data to JSON string
            })
            
            // Parse the response as JSON (converts text to JavaScript object)
            const data = await response.json()
            
            // Check if request was successful (status 200-299)
            if ( response.ok ) {
                // Signup successful, user will verify email and then sign in
                return { success: true }
            } else {
                // Request failed, return error from backend
                return { success: false, error: data.error }
            }
        } catch(err: any) {
            // Network error or other exception
            return { success: false, error: err.message}
        }
    }
    
    // When user signs in only needs email and password
    const signIn = async (email: string, password: string) => {
        try {
            // Call the backend signin endpoint
            const response = await fetch(`${config.public.apiBase}/api/auth/signin`, {
                method: 'POST',  // HTTP POST request
                headers: { 'Content-Type': 'application/json' },  // Tell backend we're sending JSON
                body: JSON.stringify({ email, password })  // Convert data to JSON string
            })
            
            // Parse the response as JSON (converts text to JavaScript object)
            const data = await response.json()
            
            // Check if request failed
            if (!response.ok) {
                return { success: false, error: data.error }
            }

            // Store token and user info
            token.value = data.token
            user.value = data.user
            isLoggedIn.value = true
            localStorage.setItem('token', data.token)
            localStorage.setItem('user', JSON.stringify(data.user))

            if (data.user.onboardingComplete === 0) {
                await navigateTo('/onboarding')
            } else {
                await navigateTo('/dashboard')
            }
            
            return { success: true }
        } catch(err: any) {
            return { success: false, error: err.message}
        }
    }

    const logout = () => {
        // Remove token from local storage
        localStorage.removeItem('token')
        localStorage.removeItem('user')

        // Reset state
        token.value = null
        isLoggedIn.value = false
        user.value = null
    }

    const initAuth = async () => {
        // Check if token exists in localStorage
        const storedToken = localStorage.getItem('token')
        const storedUser = localStorage.getItem('user')
        
        if (storedToken) {
            token.value = storedToken
            isLoggedIn.value = true

            if (storedUser) {
                user.value = JSON.parse(storedUser)
                return
            }

            // If token exists but no user cached, fetch /api/auth/me
            try {
                const resp = await fetch(`${config.public.apiBase}/api/auth/me`, {
                    headers: {
                        'Authorization': `Bearer ${storedToken}`,
                        'Content-Type': 'application/json'
                    }
                })
                if (!resp.ok) {
                    // Invalid or expired token — clear storage and state
                    localStorage.removeItem('token')
                    localStorage.removeItem('user')
                    token.value = null
                    isLoggedIn.value = false
                    user.value = null
                    return
                }
                const data = await resp.json()
                if (data?.user) {
                    user.value = data.user
                    localStorage.setItem('user', JSON.stringify(data.user))
                }
            } catch (err) {
                // On fetch error, clear token so UI isn't stuck
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                token.value = null
                isLoggedIn.value = false
                user.value = null
            }
        }
    }

    // Handle Google OAuth signin/signup
    const googleSignIn = async (credentialToken: string) => {
        try {
            // Call the backend endpoint with Google credential token
            const response = await fetch(`${config.public.apiBase}/api/auth/google`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: credentialToken })
            })
            
            // Parse response
            const data = await response.json()
            
            // Check if request failed
            if (!response.ok) {
                return { success: false, error: data.error }
            }

            // Store token and user info
            token.value = data.token
            user.value = data.user
            isLoggedIn.value = true
            localStorage.setItem('token', data.token)
            localStorage.setItem('user', JSON.stringify(data.user))

            // Redirect based on onboarding status
            if (data.user.onboardingComplete === 0) {
                await navigateTo('/onboarding')
            } else {
                await navigateTo('/dashboard')
            }
            
            return { success: true }
        } catch(err: any) {
            return { success: false, error: err.message}
        }
    }

    return {
        token,
        isLoggedIn,
        user,
        signUp,
        signIn,
        googleSignIn,
        logout,
        initAuth  // Export the function
    }


}

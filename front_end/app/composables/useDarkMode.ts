import { ref, onMounted, watch } from 'vue'

const isDarkMode = ref(false)

export function useDarkMode() {
  function applyTheme(value: boolean) {
    document.documentElement.classList.toggle('dark', value)
  }
  
  function toggleDarkMode() {
    isDarkMode.value = !isDarkMode.value
    localStorage.setItem('theme', isDarkMode.value ? 'dark' : 'light')
    applyTheme(isDarkMode.value)
  }

  // Initialize on mount (client-only automatically)
  onMounted(() => {
    const saved = localStorage.getItem('theme')
    if (saved) {
      isDarkMode.value = saved === 'dark'
    } else {
      isDarkMode.value = window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    applyTheme(isDarkMode.value)
  })

  // Watch for changes and apply theme
  // watch(isDarkMode, applyTheme)

  return { isDarkMode, toggleDarkMode }
}

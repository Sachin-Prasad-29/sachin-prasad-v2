import { useLayoutEffect, useState } from 'react'

const THEME_KEY = 'sachin-portfolio-theme'

function readTheme() {
  try {
    // dark by default: the whole visual language is built around it
    return localStorage.getItem(THEME_KEY) === 'light'
  } catch {
    return false
  }
}

export function useTheme() {
  const [isLight, setIsLight] = useState(readTheme)

  useLayoutEffect(() => {
    document.body.classList.toggle('light-theme', isLight)
    try {
      localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark')
    } catch {
      /* storage blocked: theme just won't persist */
    }
  }, [isLight])

  return { isLight, toggle: () => setIsLight((v) => !v) }
}

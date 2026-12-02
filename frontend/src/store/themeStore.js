import { create } from 'zustand'

const KEY = 'lumify-theme' // 'light' | 'dark' | 'system'

function read() {
  try {
    return localStorage.getItem(KEY) || 'system'
  } catch {
    return 'system'
  }
}

export function resolveTheme(pref) {
  if (pref === 'system') return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  return pref
}

function apply(pref) {
  const theme = resolveTheme(pref)
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1B242A' : '#FF5500')
}

export const useTheme = create((set, get) => ({
  pref: read(),
  setPref: (pref) => {
    try {
      localStorage.setItem(KEY, pref)
    } catch {
      /* abaikan */
    }
    apply(pref)
    set({ pref })
  },
  toggle: () => {
    const next = resolveTheme(get().pref) === 'dark' ? 'light' : 'dark'
    get().setPref(next)
  },
}))

export function initTheme() {
  apply(useTheme.getState().pref)
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (useTheme.getState().pref === 'system') apply('system')
  })
}

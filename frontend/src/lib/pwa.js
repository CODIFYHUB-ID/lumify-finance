import { useSyncExternalStore } from 'react'

// Status install PWA. Event "beforeinstallprompt" hanya terpicu sekali & cepat, jadi
// listener dipasang sejak aplikasi mulai (initPwaInstall di main.jsx), bukan saat komponen tampil.
let deferred = null
let state = { canInstall: false, installed: isStandalone(), ios: isIOS() }
const listeners = new Set()

function set(patch) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

export function isStandalone() {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true
}

export function isIOS() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

export function initPwaInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault() // tahan prompt bawaan browser, kita tampilkan sendiri
    deferred = e
    set({ canInstall: true })
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    set({ canInstall: false, installed: true })
  })
  window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change', (e) => set({ installed: e.matches }))
}

// Menampilkan dialog install bawaan browser. Mengembalikan true jika pengguna menyetujui.
export async function promptInstall() {
  if (!deferred) return false
  deferred.prompt()
  const { outcome } = await deferred.userChoice
  deferred = null
  set({ canInstall: false })
  return outcome === 'accepted'
}

export function useInstall() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
  )
}

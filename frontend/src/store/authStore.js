import { create } from 'zustand'
import { getRedirectResult, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth'
import { auth, googleProvider } from '../lib/firebase'
import { api } from '../lib/api'

const messages = {
  'auth/unauthorized-domain': 'Domain ini belum diizinkan di Firebase (Authentication → Settings → Authorized domains).',
  'auth/operation-not-allowed': 'Login Google belum diaktifkan di Firebase.',
  'auth/network-request-failed': 'Koneksi bermasalah. Periksa internet lalu coba lagi.',
  'auth/too-many-requests': 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.',
  'auth/internal-error': 'Terjadi kesalahan di Firebase. Coba lagi.',
}

// Popup sering diblokir di HP / PWA terpasang → pakai redirect sebagai cadangan
const fallbackToRedirect = new Set([
  'auth/popup-blocked',
  'auth/operation-not-supported-in-this-environment',
  'auth/web-storage-unsupported',
])

function toMessage(err) {
  return `${messages[err.code] || 'Gagal masuk dengan Google.'} (${err.code || err.message})`
}

export const useAuth = create((set) => ({
  user: null,
  loading: true, // true sampai Firebase selesai memeriksa sesi
  error: null,

  signInWithGoogle: async () => {
    set({ error: null })
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (popupErr) {
      if (popupErr.code === 'auth/popup-closed-by-user' || popupErr.code === 'auth/cancelled-popup-request') return
      let err = popupErr
      if (fallbackToRedirect.has(popupErr.code)) {
        try {
          await signInWithRedirect(auth, googleProvider)
          return
        } catch (redirectErr) {
          err = redirectErr
        }
      }
      console.error('Login Google gagal:', err)
      set({ error: toMessage(err) })
    }
  },

  logout: () => signOut(auth),
}))

export function initAuth() {
  // Tangkap hasil/error setelah kembali dari login redirect
  getRedirectResult(auth).catch((err) => {
    console.error('Login redirect gagal:', err)
    useAuth.setState({ error: toMessage(err) })
  })

  return onAuthStateChanged(auth, (user) => {
    useAuth.setState({ user, loading: false })
    // Sinkronkan profil ke Firestore lewat backend (tidak menghalangi UI bila backend belum jalan)
    if (user) api.post('/me').catch((e) => console.warn('Sinkron profil gagal:', e.message))
  })
}

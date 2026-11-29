import { create } from 'zustand'

// State UI global: sheet yang terbuka & toast
export const useUI = create((set) => ({
  accountSheet: null, // null | { account?: object }
  txSheet: null, // null | { accountId?, draft?, source?: 'manual'|'voice'|'receipt' }
  txDetail: null, // null | transaction
  voiceSheet: false,
  receiptSheet: false,
  toast: null,

  openAccountSheet: (account) => set({ accountSheet: { account } }),
  closeAccountSheet: () => set({ accountSheet: null }),
  openTxSheet: (opts = {}) => set({ txSheet: opts }),
  closeTxSheet: () => set({ txSheet: null }),
  openTxDetail: (tx) => set({ txDetail: tx }),
  closeTxDetail: () => set({ txDetail: null }),
  openVoiceSheet: () => set({ voiceSheet: true }),
  closeVoiceSheet: () => set({ voiceSheet: false }),
  openReceiptSheet: () => set({ receiptSheet: true }),
  closeReceiptSheet: () => set({ receiptSheet: false }),

  // Hasil AI -> buka form transaksi terisi otomatis untuk dikonfirmasi
  openDraft: (draft, source) => set({ voiceSheet: false, receiptSheet: false, txSheet: { draft, source } }),

  showToast: (message) => {
    const id = Date.now()
    set({ toast: { id, message } })
    setTimeout(() => set((s) => (s.toast?.id === id ? { toast: null } : s)), 2800)
  },
}))

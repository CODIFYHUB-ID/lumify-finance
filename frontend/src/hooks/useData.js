import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'

const get = (url, params) => api.get(url, { params }).then((r) => r.data)

export const useAccounts = () => useQuery({ queryKey: ['accounts'], queryFn: () => get('/accounts') })

export const useTransactions = (params = {}) =>
  useQuery({ queryKey: ['transactions', params], queryFn: () => get('/transactions', params) })

function useInvalidating(fn) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounts'] })
      qc.invalidateQueries({ queryKey: ['transactions'] })
    },
  })
}

export const useSaveAccount = () =>
  useInvalidating(({ id, ...body }) => (id ? api.patch(`/accounts/${id}`, body) : api.post('/accounts', body)).then((r) => r.data))

export const useDeleteAccount = () => useInvalidating((id) => api.delete(`/accounts/${id}`).then((r) => r.data))

export const useCreateTransaction = () => useInvalidating((body) => api.post('/transactions', body).then((r) => r.data))

export const useDeleteTransaction = () => useInvalidating((id) => api.delete(`/transactions/${id}`).then((r) => r.data))

// AI: hasilkan draf transaksi (tidak menyimpan apa pun)
export const useAiParseText = () => useMutation({ mutationFn: (text) => api.post('/ai/parse-text', { text }).then((r) => r.data) })

export const useAiParseReceipt = () =>
  useMutation({
    mutationFn: (blob) => {
      const form = new FormData()
      form.append('image', blob, 'struk.jpg')
      return api.post('/ai/parse-receipt', form, { timeout: 60000 }).then((r) => r.data)
    },
  })

export const errorMessage = (err) => err?.response?.data?.issues?.join(', ') || err?.response?.data?.error || err?.message || 'Terjadi kesalahan'

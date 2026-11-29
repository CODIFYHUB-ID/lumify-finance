import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import { HttpError } from '../utils/http.js'

// Haiku: model Claude paling hemat — cukup untuk ekstraksi transaksi & struk
const MODEL = 'claude-haiku-5-5'

const CATEGORIES = {
  expense: ['makanan', 'transport', 'belanja', 'tagihan', 'hiburan', 'kesehatan', 'pendidikan', 'transfer', 'lainnya'],
  income: ['gaji', 'bonus', 'investasi', 'transfer', 'lainnya'],
}

let client = null
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) throw new HttpError(503, 'Fitur AI belum diaktifkan: ANTHROPIC_API_KEY belum diisi di backend/.env')
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return client
}

// Hasil yang diminta dari AI (draf transaksi; user tetap mengonfirmasi sebelum disimpan)
const DraftSchema = z.object({
  type: z.enum(['expense', 'income']),
  amount: z.number().int().describe('Nominal dalam rupiah, bilangan bulat tanpa desimal. 0 jika tidak disebutkan.'),
  category: z.enum([...new Set([...CATEGORIES.expense, ...CATEGORIES.income])]),
  note: z.string().describe('Deskripsi singkat, maks 60 karakter, mis. "Makan siang di Warteg" atau nama toko'),
  accountId: z.string().nullable().describe('id rekening dari daftar jika disebut/terlihat, selain itu null'),
  occurredAt: z.string().nullable().describe('Waktu transaksi format ISO 8601 dengan offset +07:00 jika disebut/tertera, selain itu null'),
  items: z.array(z.object({ name: z.string(), price: z.number().int() })).describe('Rincian item (khusus struk), kosong jika tidak ada'),
  confidence: z.enum(['high', 'medium', 'low']),
})

function systemPrompt(accounts, now) {
  const list = accounts.length
    ? accounts.map((a) => `- id "${a.id}": ${a.bank}${a.name ? ` (${a.name})` : ''}${a.last4 ? ` ••${a.last4}` : ''}`).join('\n')
    : '(belum ada rekening)'
  return `Kamu asisten pencatat keuangan aplikasi Lumify Finance (Indonesia). Ubah input pengguna menjadi satu draf transaksi.

Aturan:
- Nominal dalam rupiah. Pahami bahasa sehari-hari: "25rb"/"25 ribu" = 25000, "1,5jt"/"1.5 juta" = 1500000, "goceng" = 5000, "ceban" = 10000, "gopek" = 500, "seceng" = 1000.
- type "income" hanya untuk uang masuk (gaji, dapat transfer, bonus, jual barang); selain itu "expense".
- Kategori pengeluaran: ${CATEGORIES.expense.join(', ')}. Kategori pemasukan: ${CATEGORIES.income.join(', ')}. Ojek/bensin/parkir/tol = transport; listrik/pulsa/internet/air = tagihan; minimarket/supermarket = belanja kecuali jelas makanan siap saji.
- accountId: pilih dari daftar rekening hanya jika pengguna menyebut bank/e-wallet itu atau struk menunjukkan metode bayarnya; jika ragu, null.
- occurredAt: isi hanya jika waktu/tanggal disebut ("kemarin", "tadi pagi jam 8") atau tertera di struk. Waktu sekarang: ${now} (WIB, +07:00).
- Untuk struk: amount = TOTAL yang dibayar (setelah diskon/pajak), note = nama toko.
- Jika input bukan transaksi keuangan, isi amount 0 dan confidence "low".

Rekening pengguna:
${list}`
}

function nowWIB() {
  return new Date(Date.now() + 7 * 3600e3).toISOString().replace('Z', '+07:00').slice(0, 19) + '+07:00'
}

async function extract(accounts, content) {
  let response
  try {
    response = await getClient().messages.parse({
      model: MODEL,
      max_tokens: 2048,
      output_config: { effort: 'low', format: zodOutputFormat(DraftSchema) },
      system: systemPrompt(accounts, nowWIB()),
      messages: [{ role: 'user', content }],
    })
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) throw new HttpError(503, 'ANTHROPIC_API_KEY tidak valid')
    if (err instanceof Anthropic.RateLimitError) throw new HttpError(429, 'Layanan AI sedang sibuk, coba lagi sebentar')
    if (err instanceof Anthropic.BadRequestError) throw new HttpError(400, `Permintaan AI ditolak: ${err.message}`)
    if (err instanceof Anthropic.APIError) throw new HttpError(502, 'Layanan AI sedang bermasalah, coba lagi')
    throw err
  }

  if (response.stop_reason === 'refusal') throw new HttpError(422, 'AI tidak dapat memproses input ini')
  const draft = response.parsed_output
  if (!draft) throw new HttpError(502, 'AI tidak mengembalikan hasil yang valid, coba lagi')

  // Sanitasi: pastikan kategori cocok dengan jenis & rekening memang ada
  if (!CATEGORIES[draft.type].includes(draft.category)) draft.category = 'lainnya'
  if (draft.accountId && !accounts.some((a) => a.id === draft.accountId)) draft.accountId = null
  if (draft.occurredAt && Number.isNaN(Date.parse(draft.occurredAt))) draft.occurredAt = null
  draft.amount = Math.max(0, Math.round(draft.amount))
  draft.note = draft.note.slice(0, 200)

  return { draft, usage: { input: response.usage.input_tokens, output: response.usage.output_tokens } }
}

export function parseTextTransaction(text, accounts) {
  return extract(accounts, `Catat transaksi dari ucapan berikut:\n"""${text}"""`)
}

export function parseReceipt(imageBase64, mediaType, accounts) {
  return extract(accounts, [
    { type: 'image', source: { type: 'base64', media_type: mediaType, data: imageBase64 } },
    { type: 'text', text: 'Ini foto struk/bukti pembayaran. Ekstrak transaksinya.' },
  ])
}

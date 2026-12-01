import { z } from 'zod'
import { HttpError } from '../utils/http.js'

// NVIDIA hosted API (build.nvidia.com) — model Nemotron 3 Nano Omni (teks, gambar, audio -> teks)
const BASE_URL = process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1'
const MODEL = process.env.NVIDIA_MODEL || 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning'
// Penalaran (thinking) dimatikan secara default: tugas ekstraksi sederhana, jadi lebih cepat & hemat
const THINKING = process.env.NVIDIA_THINKING === 'true'

const CATEGORIES = {
  expense: ['makanan', 'transport', 'belanja', 'tagihan', 'hiburan', 'kesehatan', 'pendidikan', 'transfer', 'lainnya'],
  income: ['gaji', 'bonus', 'investasi', 'transfer', 'lainnya'],
}

// Model ini tidak punya mode structured output, jadi JSON diminta lewat prompt lalu divalidasi di sini
const DraftSchema = z.object({
  type: z.enum(['expense', 'income']).catch('expense'),
  amount: z.coerce.number().catch(0),
  category: z.string().catch('lainnya'),
  note: z.string().catch(''),
  accountId: z.string().nullable().catch(null),
  occurredAt: z.string().nullable().catch(null),
  items: z.array(z.object({ name: z.coerce.string(), price: z.coerce.number().catch(0) })).catch([]),
  confidence: z.enum(['high', 'medium', 'low']).catch('medium'),
})

function systemPrompt(accounts, now) {
  const list = accounts.length
    ? accounts.map((a) => `- id "${a.id}": ${a.bank}${a.name ? ` (${a.name})` : ''}${a.last4 ? ` ending ${a.last4}` : ''}`).join('\n')
    : '(no accounts yet)'
  return `You are the transaction extractor of "Lumify Finance", an Indonesian personal finance app.
Input is Indonesian (often casual speech) or a photo of an Indonesian receipt. Convert it into ONE transaction draft.

Reply with ONLY a single JSON object, no markdown, no explanation, exactly these keys:
{"type":"expense|income","amount":0,"category":"...","note":"...","accountId":null,"occurredAt":null,"items":[{"name":"...","price":0}],"confidence":"high|medium|low"}

Rules:
- amount: Indonesian Rupiah as an integer, no decimals. Slang: "25rb"/"25 ribu"/"25k" = 25000, "1,5jt"/"1.5 juta" = 1500000, "goceng" = 5000, "ceban" = 10000, "gopek" = 500, "seceng" = 1000. On receipts "." is the thousands separator ("Rp 78.500" = 78500). 0 if no amount is given.
- type: "income" only for money received (salary/gaji, transfer received, bonus, selling something); otherwise "expense".
- category MUST be exactly one of these Indonesian ids (lowercase, do not translate).
  expense: ${CATEGORIES.expense.join(', ')}. income: ${CATEGORIES.income.join(', ')}.
  Food/drink/restaurant/snack/coffee = makanan.
  ojek/gojek/grab/bensin/parkir/tol = transport; listrik/pulsa/internet/PDAM = tagihan; minimarket/supermarket = belanja unless clearly ready-to-eat food.
- note: short Indonesian description, max 60 chars (e.g. "Makan bakso", or the store name for receipts).
- accountId: one id from the account list ONLY if the user names that bank/e-wallet or the receipt shows it as the payment method; otherwise null.
- occurredAt: ISO 8601 with +07:00 ONLY if a time/date is stated or printed on the receipt; otherwise null.
  Now is ${now} (WIB, UTC+7). Today = ${now.slice(0, 10)}, yesterday ("kemarin") = ${dayOffset(now, -1)}, the day before yesterday ("kemarin lusa") = ${dayOffset(now, -2)}.
  "kemarin" without a time -> yesterday at 12:00. "tadi pagi jam 8" -> today 08:00. "tadi malam" -> today 20:00 (or yesterday if now is before 06:00). Never use a future time.
- Receipts: amount = final TOTAL paid (after discounts/tax); items = purchased lines with their prices; note = store name.
- items: [] when there are no line items.
- If the input is not a financial transaction, return amount 0 and confidence "low".

User accounts:
${list}`
}

// Model kadang menjawab kategori dalam bahasa Inggris / sinonim -> petakan ke id kategori Lumify
const CATEGORY_ALIASES = {
  makanan: ['food', 'foods', 'food & drink', 'food and drink', 'drink', 'drinks', 'restaurant', 'dining', 'meal', 'snack', 'coffee', 'minuman', 'kuliner', 'makan'],
  transport: ['transportation', 'travel', 'fuel', 'gas', 'gasoline', 'parking', 'taxi', 'ride', 'bensin', 'transportasi'],
  belanja: ['shopping', 'groceries', 'grocery', 'retail', 'shop'],
  tagihan: ['bill', 'bills', 'utilities', 'utility', 'electricity', 'internet', 'phone'],
  hiburan: ['entertainment', 'leisure', 'game', 'games', 'movie'],
  kesehatan: ['health', 'medical', 'medicine', 'pharmacy', 'doctor'],
  pendidikan: ['education', 'school', 'course', 'books'],
  gaji: ['salary', 'wage', 'wages', 'payroll', 'gajian'],
  bonus: ['bonus', 'gift', 'hadiah', 'thr'],
  investasi: ['investment', 'investments', 'dividend', 'interest'],
  transfer: ['transfer', 'transfers'],
  lainnya: ['other', 'others', 'misc', 'miscellaneous'],
}
function normalizeCategory(raw) {
  const c = String(raw || '').trim().toLowerCase()
  if (CATEGORIES.expense.includes(c) || CATEGORIES.income.includes(c)) return c
  for (const [id, aliases] of Object.entries(CATEGORY_ALIASES)) if (aliases.includes(c)) return id
  return 'lainnya'
}

const nowWIB = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19) + '+07:00'
// Tanggal (YYYY-MM-DD) relatif terhadap waktu WIB
const dayOffset = (nowIso, days) => new Date(Date.parse(nowIso.slice(0, 10)) + days * 864e5).toISOString().slice(0, 10)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function apiKey() {
  const key = process.env.NVIDIA_API_KEY
  if (!key) throw new HttpError(503, 'Fitur AI belum diaktifkan: NVIDIA_API_KEY belum diisi di backend/.env')
  return key
}

async function callNvidia(messages, { withTemplateKwargs = true } = {}) {
  const headers = { Authorization: `Bearer ${apiKey()}`, 'Content-Type': 'application/json', Accept: 'application/json' }
  const body = {
    model: MODEL,
    messages,
    max_tokens: THINKING ? 6144 : 2048,
    temperature: THINKING ? 0.6 : 0.2,
    top_p: 0.95,
    stream: false,
    reasoning_budget: THINKING ? 4096 : 0,
    ...(withTemplateKwargs ? { chat_template_kwargs: { enable_thinking: THINKING } } : {}),
  }

  let res
  try {
    res = await fetch(`${BASE_URL}/chat/completions`, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(90000) })
    // 202 = masih diproses -> polling status
    for (let i = 0; res.status === 202 && i < 40; i++) {
      const reqId = res.headers.get('nvcf-reqid')
      if (!reqId) break
      await sleep(1500)
      res = await fetch(`${BASE_URL}/status/${reqId}`, { headers, signal: AbortSignal.timeout(30000) })
    }
  } catch (err) {
    if (err.name === 'TimeoutError') throw new HttpError(504, 'AI terlalu lama merespons, coba lagi')
    throw new HttpError(502, 'Tidak bisa terhubung ke layanan AI')
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    // Bila endpoint menolak chat_template_kwargs, ulangi tanpa field itu
    if (res.status === 422 && withTemplateKwargs && /chat_template_kwargs|extra|additional/i.test(detail)) {
      return callNvidia(messages, { withTemplateKwargs: false })
    }
    console.error('NVIDIA API error', res.status, detail.slice(0, 500))
    if (res.status === 401 || res.status === 403) throw new HttpError(503, 'NVIDIA_API_KEY tidak valid atau tidak punya akses ke model ini')
    if (res.status === 402) throw new HttpError(503, 'Kredit NVIDIA API habis')
    if (res.status === 429) throw new HttpError(429, 'Layanan AI sedang sibuk (batas permintaan), coba lagi sebentar')
    if (res.status === 422 || res.status === 400) throw new HttpError(400, 'Permintaan AI ditolak: input tidak didukung')
    throw new HttpError(502, 'Layanan AI sedang bermasalah, coba lagi')
  }

  const data = await res.json()
  const choice = data.choices?.[0]
  return { text: choice?.message?.content ?? '', usage: data.usage ?? {}, finish: choice?.finish_reason }
}

// Ambil objek JSON dari jawaban model (buang blok penalaran / markdown bila ada)
function extractJson(text) {
  let t = text.includes('</think>') ? text.slice(text.lastIndexOf('</think>') + 8) : text
  t = t.replace(/```(?:json)?/gi, '')
  const start = t.indexOf('{')
  const end = t.lastIndexOf('}')
  if (start === -1 || end <= start) return null
  try {
    return JSON.parse(t.slice(start, end + 1))
  } catch {
    return null
  }
}

async function extract(accounts, userContent) {
  const messages = [
    { role: 'system', content: systemPrompt(accounts, nowWIB()) },
    { role: 'user', content: userContent },
  ]

  let result = await callNvidia(messages)
  let json = extractJson(result.text)
  if (!json) {
    // Satu kali coba ulang dengan pengingat format
    result = await callNvidia([...messages, { role: 'assistant', content: result.text.slice(-2000) }, { role: 'user', content: 'Reply with ONLY the JSON object.' }])
    json = extractJson(result.text)
  }
  if (!json) throw new HttpError(502, 'AI tidak mengembalikan hasil yang valid, coba lagi')

  const draft = DraftSchema.parse(json)
  // Sanitasi: kategori cocok dengan jenis, rekening memang ada, angka bulat positif
  draft.category = normalizeCategory(draft.category)
  if (!CATEGORIES[draft.type].includes(draft.category)) draft.category = 'lainnya'
  if (draft.accountId && !accounts.some((a) => a.id === draft.accountId)) draft.accountId = null
  if (draft.occurredAt && Number.isNaN(Date.parse(draft.occurredAt))) draft.occurredAt = null
  draft.amount = Math.max(0, Math.round(draft.amount || 0))
  draft.note = draft.note.slice(0, 200)
  draft.items = draft.items.slice(0, 50).map((it) => ({ name: it.name.slice(0, 80), price: Math.max(0, Math.round(it.price || 0)) }))

  return { draft, usage: { input: result.usage.prompt_tokens, output: result.usage.completion_tokens } }
}

export function parseTextTransaction(text, accounts) {
  return extract(accounts, `Transaction (spoken/typed by the user):\n"""${text}"""`)
}

export function parseReceipt(imageBase64, mediaType, accounts) {
  return extract(accounts, [
    { type: 'text', text: 'This is a photo of a receipt / payment proof. Extract the transaction.' },
    { type: 'image_url', image_url: { url: `data:${mediaType};base64,${imageBase64}` } },
  ])
}

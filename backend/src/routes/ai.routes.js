import { Router } from 'express'
import multer from 'multer'
import { z } from 'zod'
import { db } from '../config/firebase.js'
import { requireAuth } from '../middleware/auth.js'
import { ah, HttpError, parseBody, userDoc } from '../utils/http.js'
import { parseReceipt, parseTextTransaction } from '../services/ai.js'

const router = Router()
router.use(requireAuth)

// Batas pemakaian AI per user agar token tidak terkuras (bisa diatur lewat env)
const LIMIT = Number(process.env.AI_LIMIT_PER_HOUR) || 30
const usage = new Map() // uid -> [timestamps]
function rateLimit(req, _res, next) {
  const now = Date.now()
  const recent = (usage.get(req.user.uid) || []).filter((t) => now - t < 3600e3)
  if (recent.length >= LIMIT) return next(new HttpError(429, `Batas ${LIMIT} permintaan AI per jam tercapai. Coba lagi nanti.`))
  recent.push(now)
  usage.set(req.user.uid, recent)
  next()
}

async function loadAccounts(uid) {
  const snap = await userDoc(db, uid).collection('accounts').get()
  return snap.docs.map((d) => ({ id: d.id, bank: d.get('bank'), name: d.get('name'), last4: d.get('last4') }))
}

const textSchema = z.object({ text: z.string().trim().min(2, 'Teks terlalu pendek').max(1000) })

router.post(
  '/parse-text',
  rateLimit,
  ah(async (req, res) => {
    const data = parseBody(textSchema, req, res)
    if (!data) return
    const result = await parseTextTransaction(data.text, await loadAccounts(req.user.uid))
    res.json(result)
  }),
)

const upload = multer({
  storage: multer.memoryStorage(), // foto tidak disimpan — hanya diproses lalu dibuang
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)
      ? cb(null, true)
      : cb(new HttpError(400, 'Format gambar harus JPG, PNG, atau WEBP')),
})

router.post(
  '/parse-receipt',
  rateLimit,
  (req, res, next) =>
    upload.single('image')(req, res, (err) => {
      if (err?.code === 'LIMIT_FILE_SIZE') return next(new HttpError(413, 'Ukuran foto maksimal 5 MB'))
      next(err)
    }),
  ah(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Foto struk wajib diunggah')
    const result = await parseReceipt(req.file.buffer.toString('base64'), req.file.mimetype, await loadAccounts(req.user.uid))
    res.json(result)
  }),
)

export default router

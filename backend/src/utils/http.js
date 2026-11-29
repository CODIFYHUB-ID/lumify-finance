import { Timestamp } from 'firebase-admin/firestore'

// Firestore doc -> JSON (Timestamp jadi ISO string)
export function serialize(doc) {
  const out = { id: doc.id }
  for (const [k, v] of Object.entries(doc.data() ?? {})) {
    out[k] = v instanceof Timestamp ? v.toDate().toISOString() : v
  }
  return out
}

// Validasi body dengan zod; kirim 400 bila gagal dan kembalikan null
export function parseBody(schema, req, res) {
  const result = schema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: 'Data tidak valid', issues: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) })
    return null
  }
  return result.data
}

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// Bungkus handler async agar error diteruskan ke error middleware
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

export const userDoc = (db, uid) => db.collection('users').doc(uid)

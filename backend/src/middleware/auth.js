import { adminAuth } from '../config/firebase.js'

// Verifikasi Firebase ID token; semua data diakses lewat req.user.uid
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Token tidak ditemukan' })

  try {
    const decoded = await adminAuth.verifyIdToken(token)
    req.user = { uid: decoded.uid, email: decoded.email, name: decoded.name, picture: decoded.picture }
    next()
  } catch {
    res.status(401).json({ error: 'Token tidak valid atau kedaluwarsa' })
  }
}

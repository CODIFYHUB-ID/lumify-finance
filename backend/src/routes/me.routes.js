import { Router } from 'express'
import { db } from '../config/firebase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

// Dipanggil frontend setelah login Google: buat/perbarui profil user di Firestore
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { uid, email, name, picture } = req.user
    const ref = db.collection('users').doc(uid)
    const snap = await ref.get()
    await ref.set(
      { email, name: name ?? null, photoURL: picture ?? null, ...(snap.exists ? {} : { createdAt: new Date() }), lastLoginAt: new Date() },
      { merge: true },
    )
    res.json({ uid, email, name, photoURL: picture ?? null })
  } catch (err) {
    next(err)
  }
})

export default router

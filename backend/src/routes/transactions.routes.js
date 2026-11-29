import { Router } from 'express'
import { z } from 'zod'
import { FieldValue, Timestamp } from 'firebase-admin/firestore'
import { db } from '../config/firebase.js'
import { requireAuth } from '../middleware/auth.js'
import { ah, HttpError, parseBody, serialize, userDoc } from '../utils/http.js'

const router = Router()
router.use(requireAuth)

const txCol = (uid) => userDoc(db, uid).collection('transactions')
const accRef = (uid, id) => userDoc(db, uid).collection('accounts').doc(id)

const createSchema = z.object({
  accountId: z.string().min(1),
  type: z.enum(['income', 'expense']),
  amount: z.number().int().positive('Nominal harus lebih dari 0').max(1e13),
  category: z.string().trim().min(1).max(30),
  note: z.string().trim().max(200).optional(),
  source: z.enum(['manual', 'voice', 'receipt']).optional(),
  occurredAt: z.iso.datetime({ offset: true }).optional(),
  location: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      accuracy: z.number().nonnegative().optional(),
      label: z.string().trim().max(200).optional(),
    })
    .nullable()
    .optional(),
})

const signed = (type, amount) => (type === 'income' ? amount : -amount)

// GET /api/transactions?accountId=&type=&limit=
// Filter dilakukan di memori agar tidak perlu composite index (cukup untuk skala MVP)
router.get(
  '/',
  ah(async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 300, 1000)
    const snap = await txCol(req.user.uid).orderBy('occurredAt', 'desc').limit(limit).get()
    let items = snap.docs.map(serialize)
    if (req.query.accountId) items = items.filter((t) => t.accountId === req.query.accountId)
    if (req.query.type) items = items.filter((t) => t.type === req.query.type)
    res.json(items)
  }),
)

router.post(
  '/',
  ah(async (req, res) => {
    const data = parseBody(createSchema, req, res)
    if (!data) return
    const uid = req.user.uid
    const ref = txCol(uid).doc()
    const account = accRef(uid, data.accountId)

    await db.runTransaction(async (t) => {
      const acc = await t.get(account)
      if (!acc.exists) throw new HttpError(404, 'Rekening tidak ditemukan')
      t.set(ref, {
        accountId: data.accountId,
        type: data.type,
        amount: data.amount,
        category: data.category,
        note: data.note ?? '',
        source: data.source ?? 'manual',
        location: data.location ?? null,
        occurredAt: data.occurredAt ? Timestamp.fromDate(new Date(data.occurredAt)) : FieldValue.serverTimestamp(),
        createdAt: FieldValue.serverTimestamp(),
      })
      t.update(account, { balance: FieldValue.increment(signed(data.type, data.amount)), updatedAt: FieldValue.serverTimestamp() })
    })
    res.status(201).json(serialize(await ref.get()))
  }),
)

router.delete(
  '/:id',
  ah(async (req, res) => {
    const uid = req.user.uid
    const ref = txCol(uid).doc(req.params.id)
    await db.runTransaction(async (t) => {
      const tx = await t.get(ref)
      if (!tx.exists) throw new HttpError(404, 'Transaksi tidak ditemukan')
      const account = accRef(uid, tx.get('accountId'))
      const acc = await t.get(account)
      // Kembalikan saldo rekening
      if (acc.exists) t.update(account, { balance: FieldValue.increment(-signed(tx.get('type'), tx.get('amount'))) })
      t.delete(ref)
    })
    res.json({ ok: true })
  }),
)

export default router

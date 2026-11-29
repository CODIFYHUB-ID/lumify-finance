import { Router } from 'express'
import { z } from 'zod'
import { FieldValue } from 'firebase-admin/firestore'
import { db } from '../config/firebase.js'
import { requireAuth } from '../middleware/auth.js'
import { ah, HttpError, parseBody, serialize, userDoc } from '../utils/http.js'

const router = Router()
router.use(requireAuth)

const accountsCol = (uid) => userDoc(db, uid).collection('accounts')

const base = {
  bank: z.string().trim().min(1, 'Nama bank wajib diisi').max(40),
  name: z.string().trim().max(40),
  last4: z.union([z.string().regex(/^\d{4}$/, 'Harus 4 digit angka'), z.literal('')]),
  initialBalance: z.number().int().min(-1e13).max(1e13),
  design: z.string().trim().min(1).max(30),
}
// Catatan: jangan pakai .default() di sini — di zod v4 default tetap terisi walau field dibuat partial
const createSchema = z.object({ ...base, name: base.name.optional(), last4: base.last4.optional() }).transform((d) => ({
  ...d,
  name: d.name ?? '',
  last4: d.last4 ?? '',
}))
const updateSchema = z.object(base).partial()

router.get(
  '/',
  ah(async (req, res) => {
    const snap = await accountsCol(req.user.uid).orderBy('createdAt', 'asc').get()
    res.json(snap.docs.map(serialize))
  }),
)

router.post(
  '/',
  ah(async (req, res) => {
    const data = parseBody(createSchema, req, res)
    if (!data) return
    const ref = accountsCol(req.user.uid).doc()
    await ref.set({ ...data, balance: data.initialBalance, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() })
    res.status(201).json(serialize(await ref.get()))
  }),
)

router.patch(
  '/:id',
  ah(async (req, res) => {
    const data = parseBody(updateSchema, req, res)
    if (!data) return
    const ref = accountsCol(req.user.uid).doc(req.params.id)
    await db.runTransaction(async (t) => {
      const snap = await t.get(ref)
      if (!snap.exists) throw new HttpError(404, 'Rekening tidak ditemukan')
      const update = { ...data, updatedAt: FieldValue.serverTimestamp() }
      // Ubah saldo awal -> geser saldo berjalan dengan selisihnya
      if (data.initialBalance !== undefined) {
        update.balance = FieldValue.increment(data.initialBalance - (snap.get('initialBalance') ?? 0))
      }
      t.update(ref, update)
    })
    res.json(serialize(await ref.get()))
  }),
)

router.delete(
  '/:id',
  ah(async (req, res) => {
    const uid = req.user.uid
    const ref = accountsCol(uid).doc(req.params.id)
    if (!(await ref.get()).exists) throw new HttpError(404, 'Rekening tidak ditemukan')

    // Hapus semua transaksi milik rekening ini, lalu rekeningnya
    const txs = await userDoc(db, uid).collection('transactions').where('accountId', '==', ref.id).get()
    const writer = db.bulkWriter()
    txs.docs.forEach((d) => writer.delete(d.ref))
    writer.delete(ref)
    await writer.close()
    res.json({ ok: true, deletedTransactions: txs.size })
  }),
)

export default router

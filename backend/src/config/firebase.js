import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

// Cara 1 (disarankan di hosting): satu variabel FIREBASE_SERVICE_ACCOUNT_B64 = base64 dari JSON service account
// Cara 2: tiga variabel terpisah FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY
function readCredentials() {
  const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_B64?.trim()
  if (b64) {
    try {
      const j = JSON.parse(Buffer.from(b64, 'base64').toString('utf8'))
      return { projectId: j.project_id, clientEmail: j.client_email, privateKey: j.private_key }
    } catch {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_B64 tidak valid (harus base64 dari file JSON service account)')
    }
  }
  return {
    projectId: process.env.FIREBASE_PROJECT_ID?.trim(),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL?.trim(),
    // Panel hosting kadang menyimpan tanda kutip ikut sebagai isi nilai -> buang kutip di tepi
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.trim().replace(/^["']|["']$/g, '').replace(/\\n/g, '\n'),
  }
}

const creds = readCredentials()
const missing = [
  ['FIREBASE_PROJECT_ID', creds.projectId],
  ['FIREBASE_CLIENT_EMAIL', creds.clientEmail],
  ['FIREBASE_PRIVATE_KEY', creds.privateKey],
]
  .filter(([, v]) => !v)
  .map(([k]) => k)

if (missing.length) {
  throw new Error(
    `Env Firebase belum lengkap. Variabel yang kosong/tidak terbaca: ${missing.join(', ')}. ` +
      'Isi di panel hosting (atau backend/.env) lalu deploy/restart ulang.',
  )
}
if (!creds.privateKey.includes('BEGIN PRIVATE KEY')) {
  throw new Error('FIREBASE_PRIVATE_KEY tidak berbentuk private key (harus diawali -----BEGIN PRIVATE KEY-----)')
}

if (!getApps().length) {
  initializeApp({ credential: cert(creds) })
}

export const adminAuth = getAuth()
export const db = getFirestore()

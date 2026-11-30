// Entry point untuk hosting Node.js (cPanel/Passenger, hPanel, dll).
// Sengaja CommonJS agar bisa dimuat loader hosting, lalu memuat server ESM.
process.env.NODE_ENV = process.env.NODE_ENV || 'production'

import('./backend/src/server.js').catch((err) => {
  console.error('Gagal menjalankan Lumify Finance:', err)
  process.exit(1)
})

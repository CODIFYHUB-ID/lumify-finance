# Deploy Lumify Finance ke Shared Hosting (Node.js)

Satu aplikasi Node menyajikan **frontend (PWA) + API** di satu domain.
Entry point: `app.js` · Build: `npm run build` · Start: `npm start`

```
lumify-finance/
├─ app.js                 ← startup file untuk hosting
├─ package.json           ← install, build, start dari root
├─ backend/               ← Express API (+ menyajikan frontend/dist)
│  ├─ .env.production     ← RAHASIA, tidak ikut git (upload manual / isi di panel)
│  └─ src/
└─ frontend/              ← React + Vite (hasil build: frontend/dist)
   └─ .env.production     ← config web Firebase (publik, ikut git)
```

## 1. Git baru

```bash
cd lumify-finance
git init
git add .
git commit -m "Lumify Finance: rilis pertama"
git branch -M main
git remote add origin <URL-REPO-BARU>
git push -u origin main
```

Pastikan sebelum push: `git status` **tidak** menampilkan `backend/.env`, `backend/.env.production`, atau file `*firebase-adminsdk*.json`.

## 2. Buat aplikasi Node.js di panel hosting

### Hostinger (hPanel → Websites → Node.js / "Add website" → Node.js app)
| Pengaturan | Nilai |
|---|---|
| Sumber | Repo GitHub baru (atau upload ZIP tanpa `node_modules`) |
| Node.js version | **22.x** (minimal 22.12) |
| Root directory | `/` (root repo) |
| Install command | `npm install` |
| Build command | `npm run build` |
| Start command / Entry file | `npm start` / `app.js` |

### cPanel (Setup Node.js App)
| Pengaturan | Nilai |
|---|---|
| Node.js version | 22.x |
| Application mode | Production |
| Application root | folder upload, mis. `lumify-finance` |
| Application URL | domain, mis. `finance.lumify.my.id` |
| Application startup file | `app.js` |

Lalu klik **Run NPM Install**, kemudian buka Terminal cPanel dan jalankan:
```bash
source /home/<user>/nodevenv/lumify-finance/22/bin/activate && cd ~/lumify-finance
npm run build
```
Klik **Restart**.

> Jika build gagal karena memori hosting terbatas: jalankan `npm run build` di komputer sendiri, lalu upload folder `frontend/dist` ke server.

## 3. Environment variables (rahasia)

Pilih salah satu:

**A. Upload file** — upload `backend/.env.production` (ada di komputer Anda, sudah terisi) ke folder `backend/` di server lewat File Manager.

**B. Isi di panel** (bagian *Environment variables*) — salin nilai dari `backend/.env.production`:

| Nama | Isi |
|---|---|
| `NODE_ENV` | `production` |
| `CLIENT_ORIGIN` | `https://finance.lumify.my.id` (sesuaikan domain) |
| `FIREBASE_PROJECT_ID` | `lumify-finance` |
| `FIREBASE_CLIENT_EMAIL` | dari file |
| `FIREBASE_PRIVATE_KEY` | dari file — satu baris, `\n` tetap ditulis literal |
| `AI_ENABLED` | `false` |
| `NVIDIA_API_KEY` | API key NVIDIA (build.nvidia.com), dipakai saat AI dinyalakan |
| `NVIDIA_MODEL` | `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` |

`PORT` tidak perlu diisi — hosting mengisinya otomatis. Variabel dari panel mengalahkan isi file.

## 4. Firebase

- Authentication → Settings → **Authorized domains**: pastikan domain produksi terdaftar (`finance.lumify.my.id` sudah ada).
- Domain harus **HTTPS** (aktifkan SSL di panel) — login Google, lokasi GPS, dan PWA wajib HTTPS.

## 5. Cek setelah deploy

1. Buka `https://<domain>/api/health` → harus `{"status":"ok",...}`.
2. Buka `https://<domain>` → halaman login, lalu masuk dengan Google.
3. Chrome DevTools → Application → Service Workers: `sw.js` aktif (PWA bisa di-install).

## Menyalakan AI nanti

1. Buat API key di build.nvidia.com (model Nemotron 3 Nano Omni) dan isi `NVIDIA_API_KEY`.
2. Backend: `AI_ENABLED=true`.
3. Frontend: `VITE_AI_ENABLED=true` di `frontend/.env.production`, lalu build ulang & restart.

## Update aplikasi

`git push` → di panel: redeploy (Hostinger) atau `git pull && npm install && npm run build` lalu Restart (cPanel).

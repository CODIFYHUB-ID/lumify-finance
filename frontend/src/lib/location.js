// Ambil koordinat dari browser (butuh izin lokasi & HTTPS/localhost)
export function getPosition({ timeout = 10000 } = {}) {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new Error('Perangkat tidak mendukung lokasi'))
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.round(p.coords.accuracy) }),
      (err) => reject(new Error(err.code === 1 ? 'Izin lokasi ditolak' : 'Lokasi tidak bisa didapat')),
      { enableHighAccuracy: true, timeout, maximumAge: 60000 },
    )
  })
}

// Koordinat -> nama tempat (layanan gratis tanpa API key)
export async function reverseGeocode(lat, lng) {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=id`
    const r = await fetch(url)
    if (!r.ok) throw new Error()
    const d = await r.json()
    const parts = [d.locality, d.city || d.principalSubdivision].filter(Boolean)
    return [...new Set(parts)].join(', ') || null
  } catch {
    return null
  }
}

export const mapsUrl = (loc) => `https://www.google.com/maps?q=${loc.lat},${loc.lng}`

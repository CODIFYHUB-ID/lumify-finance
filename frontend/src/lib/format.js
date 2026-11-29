const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })

// 1250000 -> "Rp 1.250.000"
export const formatRupiah = (n) => rupiah.format(n).replace(/\s/g, ' ')

import type { AxiosError } from 'axios'

/**
 * Ambil pesan error yang jelas untuk ditampilkan ke user dari AxiosError (format Laravel)
 * atau error jaringan biasa. Selalu mengembalikan string siap-tampil dengan konteks
 * dari `fallback` (jelaskan apa yang gagal dilakukan), ditambah alasan spesifik dari
 * server kalau tersedia.
 */
export function getErrorMessage(err: unknown, fallback: string): string {
  const error = err as AxiosError<any>

  // Tidak ada response dari server sama sekali -> masalah jaringan/offline
  if (!error?.response) {
    if (error?.request) {
      return `${fallback} Tidak dapat terhubung ke server, periksa koneksi internet Anda.`
    }
    return fallback
  }

  const { status, data } = error.response

  // Laravel validation error (422): tampilkan pesan validasi pertama yang relevan
  if (status === 422 && data?.errors) {
    const firstKey = Object.keys(data.errors)[0]
    const firstMsg = Array.isArray(data.errors[firstKey]) ? data.errors[firstKey][0] : data.errors[firstKey]
    if (firstMsg) return firstMsg
  }

  // Pesan eksplisit dari backend
  if (data?.message) {
    return data.message
  }

  // Fallback yang jelas per status code umum, kalau backend tidak kasih pesan
  switch (status) {
    case 401:
      return `${fallback} Sesi Anda mungkin sudah berakhir, silakan login kembali.`
    case 403:
      return `${fallback} Anda tidak memiliki akses untuk melakukan ini.`
    case 404:
      return `${fallback} Data tidak ditemukan di server.`
    case 409:
      return `${fallback} Terjadi konflik data, coba muat ulang halaman.`
    case 422:
      return `${fallback} Data yang dikirim tidak valid.`
    case 429:
      return `${fallback} Terlalu banyak permintaan, coba lagi sebentar.`
    case 500:
    case 502:
    case 503:
      return `${fallback} Server sedang bermasalah, coba lagi nanti.`
    default:
      return fallback
  }
}

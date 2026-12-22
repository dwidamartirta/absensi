<template>
  <div class="page-container pb-bottom-nav">

    <!-- Header -->
    <header class="page-header">
      <div class="page-header-inner">
        <RouterLink to="/lembur" class="btn-back">
          <ArrowLeft :size="18" />
        </RouterLink>
        <div>
          <h1 class="text-[15px] font-black tracking-tight leading-none text-slate-900">Pengajuan Lembur</h1>
          <p class="text-[10px] font-bold text-slate-400 mt-1">Isi formulir dengan lengkap &amp; benar</p>
        </div>
        <div class="w-10"></div>
      </div>
    </header>

    <main class="mx-auto max-w-md px-4 pt-5">
      <form @submit.prevent="handleSubmit" class="space-y-4">

        <!-- Info Banner -->
        <div class="alert alert-warning">
          <Clock :size="16" class="shrink-0 mt-0.5" />
          <p class="text-xs leading-relaxed">
            Pengajuan lembur hanya dapat dilakukan untuk <strong>hari ini atau kemarin</strong>. Durasi dihitung otomatis dari jam mulai dan selesai — lembur yang <strong>melewati tengah malam</strong> (mis. mulai 22:00 selesai 02:00) juga didukung.
          </p>
        </div>

        <!-- Jadwal Lembur -->
        <section class="card p-5 space-y-4">
          <div class="flex items-center gap-2 mb-1">
            <CalendarDays :size="15" class="text-slate-400" />
            <p class="section-label">Jadwal Lembur</p>
          </div>

          <div>
            <label class="label">Tanggal Lembur <span class="text-rose-500">*</span></label>
            <input id="ot-date" v-model="form.date" type="date" required :max="today" :min="yesterday"
              class="input-base" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">Jam Mulai <span class="text-rose-500">*</span></label>
              <div class="relative">
                <input id="ot-start" v-model="form.start_time" @change="enforceInterval('start_time')" type="time" step="1800" required class="input-base pr-8 font-semibold text-slate-800 w-full" />
                <Clock :size="15" class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label class="label">Jam Selesai <span class="text-rose-500">*</span></label>
              <div class="relative">
                <input id="ot-end" v-model="form.end_time" @change="enforceInterval('end_time')" type="time" step="1800" required class="input-base pr-8 font-semibold text-slate-800 w-full" />
                <Clock :size="15" class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <!-- Quick Presets -->
          <div class="mt-2">
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Pilihan Cepat Jam Mulai:</p>
            <div class="flex flex-wrap gap-1.5">
              <button
                type="button"
                v-for="preset in ['17:00', '17:30', '18:00', '18:30']"
                :key="preset"
                @click="form.start_time = preset"
                class="px-2.5 py-1 rounded-xl text-xs font-bold transition-all border"
                :class="form.start_time === preset ? 'bg-amber-500 text-white border-amber-500 shadow-sm' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'"
              >
                {{ preset }}
              </button>
            </div>
          </div>

          <!-- Quick Duration (otomatis isi Jam Selesai dari Jam Mulai) -->
          <div v-if="form.start_time" class="mt-2">
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Pilihan Cepat Durasi:</p>
            <div class="flex flex-wrap gap-1.5">
              <button
                type="button"
                v-for="hrs in [1, 2, 3, 4]"
                :key="hrs"
                @click="setEndTimeByDuration(hrs)"
                class="px-2.5 py-1 rounded-xl text-xs font-bold transition-all border"
                :class="isDurationActive(hrs) ? 'bg-amber-500 text-white border-amber-500 shadow-sm' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'"
              >
                {{ hrs }} Jam
              </button>
            </div>
          </div>

          <!-- Duration Preview -->
          <div v-if="calculatedDuration !== null" class="flex items-center justify-between rounded-2xl bg-amber-50 border border-amber-100 px-4 py-3">
            <div class="flex items-center gap-2">
              <Timer :size="15" class="text-amber-500" />
              <span class="text-xs font-semibold text-slate-600">
                Estimasi Durasi
                <span v-if="crossesMidnight" class="block text-[9px] font-bold text-amber-500 uppercase tracking-wider mt-0.5">Lintas Tengah Malam (+1 Hari)</span>
              </span>
            </div>
            <span class="text-sm font-black text-amber-600">{{ calculatedDuration }} Jam</span>
          </div>
          <div v-else-if="form.start_time && form.end_time" class="alert alert-error">
            <AlertCircle :size="15" class="shrink-0" />
            <span class="text-xs font-semibold">{{ durationErrorMessage }}</span>
          </div>
        </section>

        <!-- Detail Lembur -->
        <section class="card p-5 space-y-4">
          <div class="flex items-center gap-2 mb-1">
            <FileText :size="15" class="text-slate-400" />
            <p class="section-label">Detail Lembur</p>
          </div>

          <div>
            <label class="label">Alasan / Deskripsi Pekerjaan <span class="text-rose-500">*</span></label>
            <textarea id="ot-reason" v-model="form.reason" rows="4" minlength="10" maxlength="1000" required
              placeholder="Jelaskan pekerjaan yang dilakukan saat lembur secara detail (min. 10 karakter)..."
              class="input-base resize-none"></textarea>
            <div class="flex justify-end mt-1">
              <span class="text-[10px] font-medium" :class="form.reason.length < 10 ? 'text-rose-400' : 'text-slate-400'">
                {{ form.reason.length }} / 1000
              </span>
            </div>
          </div>

          <!-- Upload Lampiran -->
          <div class="border-t border-slate-100 pt-4">
            <label class="label mb-2">
              Lampiran Pendukung
              <span class="text-slate-400 font-normal normal-case tracking-normal ml-1">(Opsional — jpeg, png, pdf — maks. 5MB)</span>
            </label>
            <div
              class="relative flex items-center justify-center rounded-2xl border-2 border-dashed p-6 transition-all cursor-pointer"
              :class="fileName ? 'border-amber-300 bg-amber-50' : 'border-slate-200 bg-slate-50 hover:border-amber-300 hover:bg-amber-50/50'"
            >
              <input id="ot-attachment" type="file" accept=".jpg,.jpeg,.png,.pdf" class="absolute inset-0 cursor-pointer opacity-0" @change="handleFile" />
              <div class="text-center pointer-events-none">
                <component :is="fileName ? CheckCircle2 : Upload" :size="24"
                  :class="fileName ? 'mx-auto text-amber-500' : 'mx-auto text-slate-400'" />
                <p class="mt-1.5 text-[11px] font-medium" :class="fileName ? 'text-amber-700' : 'text-slate-500'">
                  {{ fileName || 'Klik untuk upload dokumen' }}
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- Error -->
        <div v-if="errorMessage" class="alert alert-error">
          <AlertCircle :size="16" class="shrink-0 mt-0.5" />
          <p class="text-xs leading-relaxed">{{ errorMessage }}</p>
        </div>

        <!-- Submit -->
        <button
          type="submit"
          :disabled="isSubmitting || calculatedDuration === null"
          class="btn-primary"
          :style="calculatedDuration !== null ? '' : 'background: #cbd5e1; box-shadow: none;'"
        >
          <div v-if="isSubmitting" class="spinner"></div>
          <Send v-else :size="16" />
          {{ isSubmitting ? 'Mengirim Pengajuan...' : 'Kirim Pengajuan Lembur' }}
        </button>

      </form>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Clock, CalendarDays, Timer, FileText, Upload, CheckCircle2, AlertCircle, Send } from 'lucide-vue-next'
import { storeOvertime } from '../api/overtime'
import { getErrorMessage } from '../utils/errorMessage'

const router = useRouter()
const today = new Date().toISOString().split('T')[0]
const yesterdayDate = new Date()
yesterdayDate.setDate(yesterdayDate.getDate() - 1)
const yesterday = yesterdayDate.toISOString().split('T')[0]

const form = ref({ date: today, start_time: '', end_time: '', reason: '' })
const fileName = ref('')
const attachmentFile = ref<File | null>(null)
const isSubmitting = ref(false)

const errorMessage = ref('')

const enforceInterval = (field: 'start_time' | 'end_time') => {
  if (!form.value[field]) return
  const [h, m] = form.value[field].split(':').map(Number)
  const totalMinutes = h * 60 + m
  const roundedTotalMinutes = Math.round(totalMinutes / 30) * 30
  const hours = Math.floor(roundedTotalMinutes / 60) % 24
  const minutes = roundedTotalMinutes % 60
  form.value[field] = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

const setEndTimeByDuration = (hours: number) => {
  if (!form.value.start_time) return
  const [h, m] = form.value.start_time.split(':').map(Number)
  const totalMinutes = h * 60 + m + hours * 60
  const endHours = Math.floor(totalMinutes / 60) % 24
  const endMinutes = totalMinutes % 60
  form.value.end_time = `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`
}

const isDurationActive = (hours: number) => {
  if (!form.value.start_time || !form.value.end_time) return false
  const [sh, sm] = form.value.start_time.split(':').map(Number)
  const [eh, em] = form.value.end_time.split(':').map(Number)
  let diff = (eh * 60 + em) - (sh * 60 + sm)
  if (diff <= 0) diff += 24 * 60 // lintas tengah malam
  return diff === hours * 60
}

const MAX_OVERTIME_MINUTES = 16 * 60

// Selisih menit jam mulai → jam selesai, dengan asumsi lintas tengah malam
// kalau jam selesai <= jam mulai (konsisten dengan logika backend).
const rawDiffMinutes = computed<number | null>(() => {
  if (!form.value.start_time || !form.value.end_time) return null
  const [sh, sm] = form.value.start_time.split(':').map(Number)
  const [eh, em] = form.value.end_time.split(':').map(Number)
  let diff = (eh * 60 + em) - (sh * 60 + sm)
  if (diff <= 0) diff += 24 * 60
  return diff
})

const crossesMidnight = computed<boolean>(() => {
  if (!form.value.start_time || !form.value.end_time) return false
  const [sh, sm] = form.value.start_time.split(':').map(Number)
  const [eh, em] = form.value.end_time.split(':').map(Number)
  return (eh * 60 + em) <= (sh * 60 + sm)
})

const calculatedDuration = computed<string | null>(() => {
  const diff = rawDiffMinutes.value
  if (diff === null || diff <= 0 || diff > MAX_OVERTIME_MINUTES) return null
  const hours = Math.floor(diff / 60)
  const mins = diff % 60
  return mins > 0 ? `${hours}j ${mins}m` : `${hours}`
})

const durationErrorMessage = computed<string>(() => {
  const diff = rawDiffMinutes.value
  if (diff !== null && diff > MAX_OVERTIME_MINUTES) {
    return `Durasi lembur maksimal 16 jam. Periksa kembali jam mulai dan selesai.`
  }
  return 'Jam selesai tidak boleh sama dengan jam mulai.'
})

const handleFile = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  const valid = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
  if (!valid.includes(file.type)) {
    errorMessage.value = 'Format file tidak didukung. Gunakan jpeg, png, atau pdf.'
    target.value = ''
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    errorMessage.value = 'Ukuran file tidak boleh melebihi 5MB.'
    target.value = ''
    return
  }
  errorMessage.value = ''
  attachmentFile.value = file
  fileName.value = file.name
}

const handleSubmit = async () => {
  if (isSubmitting.value) return
  errorMessage.value = ''
  if (calculatedDuration.value === null) {
    errorMessage.value = durationErrorMessage.value
    return
  }
  if (form.value.reason.trim().length < 10) {
    errorMessage.value = 'Alasan lembur minimal 10 karakter.'
    return
  }
  isSubmitting.value = true
  try {
    const res = await storeOvertime({
      date: form.value.date, start_time: form.value.start_time, end_time: form.value.end_time,
      reason: form.value.reason.trim(), attachment: attachmentFile.value,
    })
    router.push({ path: '/feedback', query: { status: 'success', title: 'Lembur Diajukan', message: res.data.message || 'Pengajuan lembur Anda sedang menunggu persetujuan HRD.', btn: 'Kembali ke Beranda', redirect: '/absensi' } })
  } catch (error: any) {
    errorMessage.value = getErrorMessage(error, 'Gagal mengajukan lembur.')
  } finally {
    isSubmitting.value = false
  }
}
</script>
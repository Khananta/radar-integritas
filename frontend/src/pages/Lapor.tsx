import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { AntiDoxxingBanner } from '../components/laporan/AntiDoxxingBanner'
import {
  SolidAlertIcon,
  SolidCheckCircleIcon,
  SolidCopyIcon,
  SolidSendIcon,
  SolidTicketIcon,
  SolidUserCheckIcon,
  SolidUserIncognitoIcon,
} from '../components/ui/SolidIcons'
import { solveProofOfWork, submitReport } from '../lib/api'
import {
  CATEGORY_LABELS,
  SCOPE_LABELS,
  TIMEFRAME_LABELS,
  type IssueCategory,
  type IssueScope,
  type IssueTimeframe,
} from '../types'

const COOLDOWN_KEY = 'radar_last_report_ts'
const COOLDOWN_MS = 5 * 60 * 1000 // 5 menit antar pengiriman per perangkat

const reportSchema = z.object({
  mode: z.enum(['anonim', 'bernama']),
  reporter_name: z.string().max(100, 'Nama maksimal 100 karakter').optional(),
  reporter_contact: z.string().max(120, 'Kontak maksimal 120 karakter').optional(),
  category: z.enum([
    'ai_tanpa_transparansi',
    'free_rider',
    'joki_tugas',
    'plagiarisme_kode',
    'titip_absen',
    'manipulasi_sistem',
    'penyalahgunaan_dana',
    'nepotisme_ketidakadilan',
    'lainnya',
  ]),
  scope: z.enum(['kelas', 'laboratorium', 'organisasi', 'layanan_kampus']),
  timeframe: z.enum(['minggu_ini', 'bulan_ini', 'semester_ini']),
  urgency: z.number().min(1).max(5),
  description: z
    .string()
    .trim()
    .min(15, 'Deskripsi minimal 15 karakter agar konteks isu jelas')
    .max(1500, 'Deskripsi maksimal 1500 karakter'),
  website_url: z.string().optional(),
})

type ReportFormValues = z.infer<typeof reportSchema>

export function Lapor() {
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [trackingCode, setTrackingCode] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [selectedMode, setSelectedMode] = useState<'anonim' | 'bernama'>('anonim')
  const [selectedUrgency, setSelectedUrgency] = useState<number>(3)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      mode: 'anonim',
      reporter_name: '',
      reporter_contact: '',
      category: 'ai_tanpa_transparansi',
      scope: 'kelas',
      timeframe: 'minggu_ini',
      urgency: 3,
      description: '',
      website_url: '',
    },
  })

  const handleCopyCode = async () => {
    if (!trackingCode) return
    try {
      await navigator.clipboard.writeText(trackingCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Abaikan jika clipboard tidak diizinkan
    }
  }

  const onSubmit = async (values: ReportFormValues) => {
    setSubmitError(null)

    // Lapis Anti-Spam Browser: Cooldown 5 menit
    try {
      const lastSent = Number(localStorage.getItem(COOLDOWN_KEY) ?? '0')
      const elapsed = Date.now() - lastSent
      if (lastSent > 0 && elapsed < COOLDOWN_MS) {
        const sisaMenit = Math.ceil((COOLDOWN_MS - elapsed) / 60000)
        setSubmitError(
          `Untuk mencegah spam, silakan tunggu sekitar ${sisaMenit} menit sebelum mengirim laporan baru.`,
        )
        return
      }
    } catch {
      // Lanjutkan jika localStorage tidak tersedia
    }

    try {
      // Lapis Anti-Spam: Selesaikan Proof-of-Work SHA-256 ringan
      const pow = await solveProofOfWork()

      const payload = {
        mode: values.mode,
        reporter_name: values.mode === 'bernama' ? values.reporter_name : undefined,
        reporter_contact: values.mode === 'bernama' ? values.reporter_contact : undefined,
        category: values.category,
        scope: values.scope,
        timeframe: values.timeframe,
        urgency: values.urgency,
        description: values.description,
        website_url: values.website_url,
        pow_timestamp: pow.timestamp,
        pow_nonce: pow.nonce,
      }

      const res = await submitReport(payload)
      try {
        localStorage.setItem(COOLDOWN_KEY, String(Date.now()))
      } catch {
        // Abaikan
      }
      setTrackingCode(res.tracking_code)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      reset()
      setSelectedMode('anonim')
      setSelectedUrgency(3)
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : 'Gagal mengirim laporan. Silakan coba lagi.',
      )
    }
  }

  if (trackingCode) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-[0_14px_36px_-18px_rgba(17,19,24,0.12)] sm:p-10">
          <div className="flex items-start gap-3.5">
            <SolidCheckCircleIcon className="mt-0.5 h-7 w-7 shrink-0 text-[#15803D]" />
            <div className="flex-1">
              <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111318]">
                Laporan Berhasil Diterima
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#525866]">
                Simpan kode laporan di bawah ini untuk memantau status moderasi laporan
                Anda kapan saja melalui menu <strong>Cek Laporan</strong>.
              </p>

              {/* Tracking Code Box */}
              <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-medium text-[#991B1B]">
                    Kode Pelacakan Laporan Anda
                  </p>
                  <p className="mt-1 font-mono text-2xl font-semibold tracking-wider text-[#111318]">
                    {trackingCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="btn-glass-red-sm"
                >
                  <SolidCopyIcon className="h-3.5 w-3.5" />
                  <span>{copied ? 'Kode Disalin' : 'Salin Kode'}</span>
                </button>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  to={`/cek-laporan?code=${encodeURIComponent(trackingCode)}`}
                  className="btn-glass-red w-full sm:w-auto"
                >
                  <SolidTicketIcon className="h-4 w-4" />
                  <span>Cek Status Laporan</span>
                </Link>
                <Link to="/radar" className="btn-glass-neutral w-full sm:w-auto">
                  Lihat Radar Data
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111318] sm:text-[34px]">
            Laporkan Isu Integritas Kampus
          </h1>
          <p className="mt-2 text-base leading-relaxed text-[#525866]">
            Pilih mode anonim untuk melapor tanpa identitas, atau mode bernama jika
            bersedia dihubungi tim projek sosial.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Honeypot tersembunyi untuk menjebak bot spam */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website_url">Website</label>
            <input
              id="website_url"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              {...register('website_url')}
            />
          </div>

          {/* Dual-mode selector */}
          <div>
            <label className="block text-sm font-medium text-[#111318]">
              Mode pelaporan
            </label>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedMode('anonim')
                  setValue('mode', 'anonim')
                }}
                className={`flex min-h-[44px] items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                  selectedMode === 'anonim'
                    ? 'border-[#ED1E28] bg-[#FEF2F2]/70'
                    : 'border-[#E5E7EB] bg-white hover:bg-[#F7F8FA]'
                }`}
              >
                <SolidUserIncognitoIcon
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    selectedMode === 'anonim' ? 'text-[#ED1E28]' : 'text-[#525866]'
                  }`}
                />
                <div>
                  <p className="text-sm font-semibold text-[#111318]">Mode anonim</p>
                  <p className="mt-1 text-[13px] leading-snug text-[#525866]">
                    Tanpa nama, tanpa NIM, dan server tidak mencatat alamat IP.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedMode('bernama')
                  setValue('mode', 'bernama')
                }}
                className={`flex min-h-[44px] items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                  selectedMode === 'bernama'
                    ? 'border-[#ED1E28] bg-[#FEF2F2]/70'
                    : 'border-[#E5E7EB] bg-white hover:bg-[#F7F8FA]'
                }`}
              >
                <SolidUserCheckIcon
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    selectedMode === 'bernama' ? 'text-[#ED1E28]' : 'text-[#525866]'
                  }`}
                />
                <div>
                  <p className="text-sm font-semibold text-[#111318]">Mode bernama</p>
                  <p className="mt-1 text-[13px] leading-snug text-[#525866]">
                    Identitas hanya dilihat moderator, tidak pernah tampil di publik.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {selectedMode === 'bernama' && (
            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reporter_name"
                  className="block text-sm font-medium text-[#111318]"
                >
                  Nama atau inisial (opsional)
                </label>
                <input
                  id="reporter_name"
                  type="text"
                  placeholder="Mahasiswa IF-05"
                  {...register('reporter_name')}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111318] focus:border-[#ED1E28] focus:outline-none focus:ring-2 focus:ring-[#ED1E28]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="reporter_contact"
                  className="block text-sm font-medium text-[#111318]"
                >
                  Email atau nomor kontak (opsional)
                </label>
                <input
                  id="reporter_contact"
                  type="text"
                  placeholder="nama@student.telkomuniversity.ac.id"
                  {...register('reporter_contact')}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111318] focus:border-[#ED1E28] focus:outline-none focus:ring-2 focus:ring-[#ED1E28]/15"
                />
              </div>
            </div>
          )}

          {/* Kategori */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-[#111318]">
              Kategori isu
            </label>
            <select
              id="category"
              {...register('category')}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111318] focus:border-[#ED1E28] focus:outline-none focus:ring-2 focus:ring-[#ED1E28]/15"
            >
              {(Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          {/* Lingkup & Periode */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="scope" className="block text-sm font-medium text-[#111318]">
                Lingkup kejadian
              </label>
              <select
                id="scope"
                {...register('scope')}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111318] focus:border-[#ED1E28] focus:outline-none focus:ring-2 focus:ring-[#ED1E28]/15"
              >
                {(Object.keys(SCOPE_LABELS) as IssueScope[]).map((key) => (
                  <option key={key} value={key}>
                    {SCOPE_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="timeframe" className="block text-sm font-medium text-[#111318]">
                Periode kejadian
              </label>
              <select
                id="timeframe"
                {...register('timeframe')}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111318] focus:border-[#ED1E28] focus:outline-none focus:ring-2 focus:ring-[#ED1E28]/15"
              >
                {(Object.keys(TIMEFRAME_LABELS) as IssueTimeframe[]).map((key) => (
                  <option key={key} value={key}>
                    {TIMEFRAME_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tingkat Urgensi */}
          <div>
            <span className="block text-sm font-medium text-[#111318]">
              Tingkat urgensi (1 ringan hingga 5 sangat mendesak)
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    setSelectedUrgency(level)
                    setValue('urgency', level)
                  }}
                  className={`min-h-[44px] min-w-[48px] rounded-full border px-4 text-sm font-medium tabular-nums transition-colors ${
                    selectedUrgency === level
                      ? 'border-[#ED1E28] bg-[#ED1E28] text-white'
                      : 'border-[#E5E7EB] bg-white text-[#525866] hover:bg-[#F7F8FA] hover:text-[#111318]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <AntiDoxxingBanner />

          {/* Deskripsi */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-[#111318]">
              Deskripsi kejadian tanpa identitas pribadi
            </label>
            <textarea
              id="description"
              rows={5}
              placeholder="Ceritakan pola kejadian secara umum tanpa menyebut nama orang atau NIM."
              {...register('description')}
              className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white p-3.5 text-sm leading-relaxed text-[#111318] focus:border-[#ED1E28] focus:outline-none focus:ring-2 focus:ring-[#ED1E28]/15"
            />
            {errors.description && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[#B91C1C]">
                <SolidAlertIcon className="h-4 w-4 shrink-0" />
                <span>{errors.description.message}</span>
              </p>
            )}
          </div>

          {submitError && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"
            >
              <SolidAlertIcon className="h-5 w-5 shrink-0 text-[#ED1E28]" />
              <span>{submitError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-glass-red w-full sm:w-auto"
          >
            <SolidSendIcon className="h-4 w-4" />
            <span>{isSubmitting ? 'Memverifikasi & Mengirim...' : 'Kirim Laporan'}</span>
          </button>
        </form>
      </div>
    </div>
  )
}

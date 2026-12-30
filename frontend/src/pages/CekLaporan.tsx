import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  SolidAlertIcon,
  SolidCheckCircleIcon,
  SolidClockIcon,
  SolidSearchIcon,
  SolidThumbsUpIcon,
  SolidXCircleIcon,
} from '../components/ui/SolidIcons'
import { trackReportByCode } from '../lib/api'
import {
  CATEGORY_LABELS,
  REPORT_STATUS_LABELS,
  SCOPE_LABELS,
  TIMEFRAME_LABELS,
  type TrackedReport,
} from '../types'

function formatDateID(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export function CekLaporan() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCode = searchParams.get('code') ?? ''

  const [codeInput, setCodeInput] = useState(initialCode)
  const [result, setResult] = useState<TrackedReport | null>(null)
  const [loading, setLoading] = useState(Boolean(initialCode))
  const [error, setError] = useState<string | null>(null)

  const performLookup = async (code: string) => {
    const trimmed = code.trim().toUpperCase()
    if (!trimmed) return
    setLoading(true)
    setError(null)
    try {
      const data = await trackReportByCode(trimmed)
      setResult(data)
    } catch (err: unknown) {
      setResult(null)
      setError(err instanceof Error ? err.message : 'Kode laporan tidak ditemukan.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialCode) {
      void performLookup(initialCode)
    }
  }, [initialCode])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = codeInput.trim().toUpperCase()
    if (!clean) return
    setSearchParams({ code: clean })
    void performLookup(clean)
  }

  return (
    <div className="bg-[#F7F8FA] py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111318] sm:text-[34px]">
            Cek Status Laporan
          </h1>
          <p className="mt-2 text-base leading-relaxed text-[#525866]">
            Masukkan kode pelacakan yang Anda terima setelah mengirim laporan untuk melihat
            status moderasinya tanpa perlu masuk akun.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xs sm:flex-row"
        >
          <div className="relative flex-1">
            <SolidSearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#868C98]" />
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              placeholder="Contoh: RI-2026-A7K9P2"
              className="min-h-[44px] w-full rounded-full border border-[#E5E7EB] bg-[#F7F8FA] pl-10 pr-4 font-mono text-sm uppercase tracking-wider text-[#111318] focus:border-[#ED1E28] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !codeInput.trim()}
            className="btn-glass-red w-full sm:w-auto"
          >
            <span>{loading ? 'Mencari...' : 'Cek Status'}</span>
          </button>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-2.5 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"
          >
            <SolidAlertIcon className="h-5 w-5 shrink-0 text-[#ED1E28]" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="mt-6 rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF0F4] pb-5">
              <div>
                <p className="text-xs font-medium text-[#868C98]">Kode Laporan</p>
                <p className="mt-0.5 font-mono text-xl font-semibold tracking-wider text-[#111318]">
                  {result.tracking_code}
                </p>
              </div>

              <span
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium ${
                  result.status === 'approved'
                    ? 'bg-[#F0FDF4] text-[#15803D]'
                    : result.status === 'rejected'
                      ? 'bg-[#FEF2F2] text-[#B91C1C]'
                      : 'bg-[#FFFBEB] text-[#B45309]'
                }`}
              >
                {result.status === 'approved' ? (
                  <SolidCheckCircleIcon className="h-4 w-4" />
                ) : result.status === 'rejected' ? (
                  <SolidXCircleIcon className="h-4 w-4" />
                ) : (
                  <SolidClockIcon className="h-4 w-4" />
                )}
                <span>{REPORT_STATUS_LABELS[result.status]}</span>
              </span>
            </div>

            {/* Stepper Status */}
            <div className="mt-6 grid grid-cols-3 gap-2 text-center text-xs font-medium">
              <div className="rounded-xl bg-[#FEF2F2] px-2 py-2.5 text-[#ED1E28]">
                1. Diterima
              </div>
              <div
                className={`rounded-xl px-2 py-2.5 ${
                  result.status === 'pending'
                    ? 'bg-[#FFFBEB] text-[#B45309]'
                    : 'bg-[#FEF2F2] text-[#ED1E28]'
                }`}
              >
                2. Moderasi
              </div>
              <div
                className={`rounded-xl px-2 py-2.5 ${
                  result.status === 'approved'
                    ? 'bg-[#F0FDF4] text-[#15803D]'
                    : result.status === 'rejected'
                      ? 'bg-[#FEF2F2] text-[#B91C1C]'
                      : 'bg-[#F7F8FA] text-[#868C98]'
                }`}
              >
                3. {result.status === 'rejected' ? 'Ditolak' : 'Tayang Publik'}
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-[#F7F8FA] p-4">
                <dt className="text-xs text-[#868C98]">Kategori isu</dt>
                <dd className="mt-1 font-medium text-[#111318]">
                  {CATEGORY_LABELS[result.category] ?? result.category}
                </dd>
              </div>
              <div className="rounded-xl bg-[#F7F8FA] p-4">
                <dt className="text-xs text-[#868C98]">Lingkup &amp; Periode</dt>
                <dd className="mt-1 font-medium text-[#111318]">
                  {SCOPE_LABELS[result.scope]} &middot; {TIMEFRAME_LABELS[result.timeframe]}
                </dd>
              </div>
              <div className="rounded-xl bg-[#F7F8FA] p-4">
                <dt className="text-xs text-[#868C98]">Waktu dikirim</dt>
                <dd className="mt-1 font-medium text-[#111318]">
                  {formatDateID(result.created_at)}
                </dd>
              </div>
              <div className="rounded-xl bg-[#F7F8FA] p-4">
                <dt className="text-xs text-[#868C98]">Validasi komunitas</dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 font-medium tabular-nums text-[#111318]">
                  <SolidThumbsUpIcon className="h-4 w-4 text-[#ED1E28]" />
                  <span>{result.support_count} dukungan (+1)</span>
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  )
}

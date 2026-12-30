import { useEffect, useState } from 'react'
import { SolidCheckCircleIcon, SolidClockIcon, SolidMegaphoneIcon } from '../components/ui/SolidIcons'
import { fetchActionPlans } from '../lib/api'
import {
  ACTION_STATUS_LABELS,
  CATEGORY_SHORT_LABELS,
  type ActionItem,
  type ActionStatus,
} from '../types'

const STATUS_STYLE: Record<ActionStatus, string> = {
  berjalan: 'bg-[#FFFBEB] text-[#B45309]',
  direncanakan: 'bg-[#EFF6FF] text-[#1D4ED8]',
  selesai: 'bg-[#F0FDF4] text-[#15803D]',
}

export function Gerakan() {
  const [items, setItems] = useState<ActionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchActionPlans()
      .then((data) => {
        if (active) {
          setItems(data)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Gagal memuat rencana gerakan.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="bg-[#F7F8FA] py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111318] sm:text-[34px]">
            Hub Gerakan dan Rencana Aksi Kampus
          </h1>
          <p className="mt-2 text-base leading-relaxed text-[#525866]">
            Data laporan di RadarIntegritas diterjemahkan menjadi kampanye literasi,
            perbaikan tata kelola, dan aksi nyata mahasiswa.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
            {error}
          </div>
        )}

        <div className="mt-8 space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-sm text-[#868C98]">
              Memuat daftar rencana aksi
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-sm text-[#868C98]">
              Belum ada rencana aksi yang dipublikasikan.
            </div>
          ) : (
            items.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                  <span className="inline-flex items-center gap-2 font-medium text-[#525866]">
                    <SolidMegaphoneIcon className="h-4 w-4 text-[#ED1E28]" />
                    <span>{CATEGORY_SHORT_LABELS[item.category] ?? item.category}</span>
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLE[item.status]}`}
                  >
                    {item.status === 'selesai' ? (
                      <SolidCheckCircleIcon className="h-3.5 w-3.5" />
                    ) : (
                      <SolidClockIcon className="h-3.5 w-3.5" />
                    )}
                    <span>{ACTION_STATUS_LABELS[item.status]}</span>
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-semibold text-[#111318]">{item.title}</h2>
                <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[#525866]">
                  {item.summary}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

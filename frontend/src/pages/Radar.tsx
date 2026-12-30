import { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { SolidResetIcon, SolidThumbsUpIcon } from '../components/ui/SolidIcons'
import { fetchPublicReports, fetchRadarSummary, validateReport } from '../lib/api'
import {
  CATEGORY_LABELS,
  CATEGORY_SHORT_LABELS,
  SCOPE_LABELS,
  TIMEFRAME_LABELS,
  type IssueCategory,
  type IssueScope,
  type IssueTimeframe,
  type PublicReport,
  type RadarSummary,
} from '../types'

const STORAGE_KEY = 'radar_validated_report_ids'
const SCOPE_COLORS = ['#ED1E28', '#14171F', '#D97706', '#64748B']

function getValidatedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

export function Radar() {
  const [scope, setScope] = useState('')
  const [timeframe, setTimeframe] = useState('')
  const [category, setCategory] = useState('')

  const [summary, setSummary] = useState<RadarSummary | null>(null)
  const [reports, setReports] = useState<PublicReport[]>([])
  const [validatedIds, setValidatedIds] = useState<string[]>(getValidatedIds)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [validatingId, setValidatingId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchRadarSummary({ scope, timeframe }),
      fetchPublicReports({ category, scope, timeframe }),
    ])
      .then(([sumData, repData]) => {
        if (active) {
          setSummary(sumData)
          setReports(repData)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Gagal memuat data radar.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [category, scope, timeframe])

  const handleSupport = async (reportId: string) => {
    if (validatedIds.includes(reportId) || validatingId === reportId) return
    setValidatingId(reportId)
    try {
      const result = await validateReport(reportId)
      setReports((prev) =>
        prev.map((item) =>
          item.id === reportId
            ? { ...item, support_count: result.support_count }
            : item,
        ),
      )
      const nextIds = [...validatedIds, reportId]
      setValidatedIds(nextIds)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds))
    } catch {
      // Abaikan jika gagal sementara
    } finally {
      setValidatingId(null)
    }
  }

  const barData =
    summary?.categories.map((c) => ({
      name: CATEGORY_SHORT_LABELS[c.category as IssueCategory] ?? c.category,
      laporan: c.report_count,
    })) ?? []

  const trendData = summary?.weekly_trends ?? []
  const scopeList = summary?.scopes ?? []
  const totalScopeCount = scopeList.reduce((acc, s) => acc + s.report_count, 0)

  return (
    <div className="bg-[#F7F8FA] py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111318] sm:text-[34px]">
            Radar Sebaran Isu Integritas
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#525866]">
            Pantau pola isu kampus berdasarkan lingkup dan periode waktu, serta berikan
            validasi kolektif jika Anda menyaksikan pola serupa.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:grid-cols-4">
          <select
            aria-label="Filter kategori"
            value={category}
            onChange={(e) => {
              setLoading(true)
              setCategory(e.target.value)
            }}
            className="min-h-[44px] rounded-full border border-[#E5E7EB] bg-[#F7F8FA] px-4 text-sm text-[#111318] focus:border-[#ED1E28] focus:bg-white focus:outline-none"
          >
            <option value="">Semua kategori</option>
            {(Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((key) => (
              <option key={key} value={key}>
                {CATEGORY_SHORT_LABELS[key]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter lingkup"
            value={scope}
            onChange={(e) => {
              setLoading(true)
              setScope(e.target.value)
            }}
            className="min-h-[44px] rounded-full border border-[#E5E7EB] bg-[#F7F8FA] px-4 text-sm text-[#111318] focus:border-[#ED1E28] focus:bg-white focus:outline-none"
          >
            <option value="">Semua lingkup</option>
            {(Object.keys(SCOPE_LABELS) as IssueScope[]).map((key) => (
              <option key={key} value={key}>
                {SCOPE_LABELS[key]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter periode"
            value={timeframe}
            onChange={(e) => {
              setLoading(true)
              setTimeframe(e.target.value)
            }}
            className="min-h-[44px] rounded-full border border-[#E5E7EB] bg-[#F7F8FA] px-4 text-sm text-[#111318] focus:border-[#ED1E28] focus:bg-white focus:outline-none"
          >
            <option value="">Semua periode</option>
            {(Object.keys(TIMEFRAME_LABELS) as IssueTimeframe[]).map((key) => (
              <option key={key} value={key}>
                {TIMEFRAME_LABELS[key]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setLoading(true)
              setCategory('')
              setScope('')
              setTimeframe('')
            }}
            className="btn-glass-neutral"
          >
            <SolidResetIcon className="h-4 w-4 text-[#ED1E28]" />
            <span>Reset Filter</span>
          </button>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
            {error}
          </div>
        )}

        {/* SmartHR-Style Informative Charts */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Capsule Bar Chart */}
          <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 sm:p-6 lg:col-span-7">
            <h2 className="text-base font-semibold text-[#111318]">
              Distribusi Laporan per Kategori
            </h2>
            <p className="mt-0.5 text-xs text-[#868C98]">
              Perbandingan jumlah laporan terverifikasi pada tiap kategori
            </p>
            <div className="mt-4 h-72 w-full">
              {loading ? (
                <div className="flex h-full items-center justify-center text-sm text-[#868C98]">
                  Memuat grafik
                </div>
              ) : barData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-[#868C98]">
                  Tidak ada data untuk filter ini
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 22, right: 12, left: -16, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F4" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12, fill: '#525866' }}
                      axisLine={{ stroke: '#E5E7EB' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: '#868C98' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: '#F7F8FA' }}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E5E7EB',
                        borderRadius: '12px',
                        fontSize: '13px',
                      }}
                    />
                    <Bar dataKey="laporan" name="Laporan" radius={[10, 10, 10, 10]} maxBarSize={40}>
                      <LabelList
                        dataKey="laporan"
                        position="top"
                        style={{ fill: '#111318', fontSize: 12, fontWeight: 600 }}
                      />
                      {barData.map((_, idx) => (
                        <Cell
                          key={`radar-bar-${idx}`}
                          fill={idx === 0 ? '#ED1E28' : idx === 1 ? '#14171F' : '#CBD5E1'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Gradient Area Chart (SmartHR Trend Style) */}
          <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 sm:p-6 lg:col-span-5">
            <h2 className="text-base font-semibold text-[#111318]">
              Tren Laporan Mingguan
            </h2>
            <p className="mt-0.5 text-xs text-[#868C98]">
              Perkembangan laporan disetujui dalam 6 minggu terakhir
            </p>
            <div className="mt-4 h-72 w-full">
              {loading ? (
                <div className="flex h-full items-center justify-center text-sm text-[#868C98]">
                  Memuat tren
                </div>
              ) : trendData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-[#868C98]">
                  Belum ada data tren mingguan
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 12, right: 14, left: -18, bottom: 8 }}>
                    <defs>
                      <linearGradient id="radarRedFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ED1E28" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#ED1E28" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F4" vertical={false} />
                    <XAxis
                      dataKey="week_label"
                      tick={{ fontSize: 12, fill: '#525866' }}
                      axisLine={{ stroke: '#E5E7EB' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: '#868C98' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E5E7EB',
                        borderRadius: '12px',
                        fontSize: '13px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="report_count"
                      name="Laporan masuk"
                      stroke="#ED1E28"
                      strokeWidth={2.5}
                      fill="url(#radarRedFill)"
                      dot={{ r: 4, fill: '#ED1E28', strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Segmented Scope Distribution Bar (SmartHR Style) */}
        {scopeList.length > 0 && totalScopeCount > 0 && (
          <div className="mt-6 rounded-3xl border border-[#E5E7EB] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#111318]">
                Proporsi Lingkup Kejadian
              </h2>
              <span className="text-xs font-medium tabular-nums text-[#868C98]">
                Total {totalScopeCount} laporan
              </span>
            </div>

            <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-[#EEF0F4]">
              {scopeList.map((item, idx) => {
                const pct = Math.round((item.report_count / totalScopeCount) * 100)
                return (
                  <div
                    key={item.scope}
                    style={{
                      width: `${pct}%`,
                      backgroundColor: SCOPE_COLORS[idx % SCOPE_COLORS.length],
                    }}
                    title={`${SCOPE_LABELS[item.scope]}: ${item.report_count} (${pct}%)`}
                  />
                )
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {scopeList.map((item, idx) => {
                const pct = Math.round((item.report_count / totalScopeCount) * 100)
                return (
                  <div key={item.scope} className="flex items-center gap-2.5 text-sm">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: SCOPE_COLORS[idx % SCOPE_COLORS.length] }}
                    />
                    <span className="text-[#525866]">{SCOPE_LABELS[item.scope]}</span>
                    <span className="ml-auto font-semibold tabular-nums text-[#111318]">
                      {pct}%
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Public Reports Feed */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold text-[#111318]">
            Catatan Isu Publik
          </h2>
          <p className="mt-1 text-sm text-[#525866]">
            Berikan validasi apabila Anda pernah menyaksikan pola kejadian serupa.
          </p>

          <div className="mt-4 space-y-3">
            {loading ? (
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-sm text-[#868C98]">
                Memuat daftar isu publik
              </div>
            ) : reports.length === 0 ? (
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-sm text-[#868C98]">
                Belum ada laporan yang sesuai dengan filter pilihan Anda.
              </div>
            ) : (
              reports.map((rep) => {
                const isSupported = validatedIds.includes(rep.id)
                return (
                  <article
                    key={rep.id}
                    className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                      <div className="flex flex-wrap items-center gap-2 text-[#525866]">
                        <span className="font-semibold text-[#111318]">
                          {CATEGORY_SHORT_LABELS[rep.category] ?? rep.category}
                        </span>
                        <span>&middot;</span>
                        <span>{SCOPE_LABELS[rep.scope]}</span>
                        <span>&middot;</span>
                        <span>{TIMEFRAME_LABELS[rep.timeframe]}</span>
                      </div>
                      <span className="tabular-nums text-[#868C98]">
                        Urgensi {rep.urgency}/5
                      </span>
                    </div>

                    <p className="mt-3 text-[15px] leading-relaxed text-[#111318]">
                      {rep.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F3F5] pt-4">
                      <span className="text-[13px] text-[#868C98]">
                        {rep.mode === 'anonim' ? 'Mode anonim' : 'Mode bernama (dirahasiakan)'}
                      </span>

                      <button
                        type="button"
                        disabled={isSupported || validatingId === rep.id}
                        onClick={() => handleSupport(rep.id)}
                        className={isSupported ? 'btn-glass-red-sm' : 'btn-glass-neutral min-h-[40px] px-4 py-1.5 text-xs'}
                      >
                        <SolidThumbsUpIcon className="h-3.5 w-3.5" />
                        <span>{isSupported ? 'Divalidasi' : '+1 Saya juga melihat'}</span>
                        <span className="tabular-nums font-semibold">
                          ({rep.support_count})
                        </span>
                      </button>
                    </div>
                  </article>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

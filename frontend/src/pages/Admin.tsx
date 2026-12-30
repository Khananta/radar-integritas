import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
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
import { BrandLogo } from '../components/ui/BrandLogo'
import {
  SolidCheckCircleIcon,
  SolidClipboardIcon,
  SolidCloseIcon,
  SolidDashboardIcon,
  SolidDownloadIcon,
  SolidExternalIcon,
  SolidLogoutIcon,
  SolidMegaphoneIcon,
  SolidMenuIcon,
  SolidPlusIcon,
  SolidPrinterIcon,
  SolidSearchIcon,
  SolidXCircleIcon,
} from '../components/ui/SolidIcons'
import {
  clearAdminSession,
  createActionPlan,
  fetchActionPlans,
  fetchAdminReports,
  fetchRadarSummary,
  getAdminToken,
  getAdminUser,
  updateActionPlanStatus,
  updateReportStatus,
} from '../lib/api'
import {
  ACTION_STATUS_LABELS,
  CATEGORY_LABELS,
  CATEGORY_SHORT_LABELS,
  REPORT_STATUS_LABELS,
  SCOPE_LABELS,
  TIMEFRAME_LABELS,
  type ActionItem,
  type ActionStatus,
  type ActionType,
  type AdminReport,
  type IssueCategory,
  type RadarSummary,
  type ReportStatus,
} from '../types'

type AdminTab = 'ringkasan' | 'moderasi' | 'gerakan' | 'cetak'

const STATUS_DOT: Record<ReportStatus, string> = {
  pending: 'bg-[#D97706]',
  approved: 'bg-[#15803D]',
  rejected: 'bg-[#ED1E28]',
}

const SCOPE_COLORS = ['#ED1E28', '#14171F', '#D97706', '#64748B']

function formatDateID(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

function escapeCSV(val: string | number): string {
  const str = String(val).replaceAll('"', '""')
  return `"${str}"`
}

export function Admin() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const adminUser = getAdminUser()

  const rawTab = searchParams.get('tab')
  const activeTab: AdminTab =
    rawTab === 'moderasi' || rawTab === 'gerakan' || rawTab === 'cetak' ? rawTab : 'ringkasan'

  const setActiveTab = (tab: AdminTab) => {
    setSearchParams(tab === 'ringkasan' ? {} : { tab }, { replace: true })
  }

  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [allReports, setAllReports] = useState<AdminReport[]>([])
  const [summary, setSummary] = useState<RadarSummary | null>(null)
  const [actionItems, setActionItems] = useState<ActionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [statusFilter, setStatusFilter] = useState<string>('pending')
  const [searchQuery, setSearchQuery] = useState('')

  const [newCategory, setNewCategory] = useState<IssueCategory>('ai_tanpa_transparansi')
  const [newTitle, setNewTitle] = useState('')
  const [newSummary, setNewSummary] = useState('')
  const [newType, setNewType] = useState<ActionType>('gerakan')
  const [creatingPlan, setCreatingPlan] = useState(false)

  const [todayFormatted] = useState(() =>
    new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date()),
  )

  useEffect(() => {
    if (!getAdminToken()) {
      navigate('/masuk', { replace: true })
      return
    }

    let active = true
    Promise.all([fetchAdminReports(), fetchRadarSummary(), fetchActionPlans()])
      .then(([repData, sumData, actData]) => {
        if (active) {
          setAllReports(repData)
          setSummary(sumData)
          setActionItems(actData)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          const msg = err instanceof Error ? err.message : 'Gagal memuat data dashboard.'
          if (msg.toLowerCase().includes('sesi') || msg.toLowerCase().includes('token')) {
            clearAdminSession()
            navigate('/masuk', { replace: true })
            return
          }
          setError(msg)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [navigate])

  const counts = useMemo(() => {
    const pending = allReports.filter((r) => r.status === 'pending').length
    const approved = allReports.filter((r) => r.status === 'approved').length
    const rejected = allReports.filter((r) => r.status === 'rejected').length
    const supports = allReports.reduce((acc, r) => acc + r.support_count, 0)
    return { total: allReports.length, pending, approved, rejected, supports }
  }, [allReports])

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return allReports.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false
      if (!q) return true
      const catLabel = (CATEGORY_LABELS[r.category] ?? r.category).toLowerCase()
      return (
        r.description.toLowerCase().includes(q) ||
        catLabel.includes(q) ||
        (SCOPE_LABELS[r.scope] ?? '').toLowerCase().includes(q)
      )
    })
  }, [allReports, statusFilter, searchQuery])

  const approvedReports = useMemo(
    () => allReports.filter((r) => r.status === 'approved'),
    [allReports],
  )

  const pendingQueue = useMemo(
    () => allReports.filter((r) => r.status === 'pending').slice(0, 4),
    [allReports],
  )

  const chartData =
    summary?.categories.map((c) => ({
      name: CATEGORY_SHORT_LABELS[c.category as IssueCategory] ?? c.category,
      laporan: c.report_count,
    })) ?? []

  const trendData = summary?.weekly_trends ?? []
  const scopeList = summary?.scopes ?? []
  const totalScopeCount = scopeList.reduce((acc, s) => acc + s.report_count, 0)

  const handleModerate = async (id: string, nextStatus: ReportStatus) => {
    setBusyId(id)
    try {
      await updateReportStatus(id, nextStatus)
      setAllReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r)),
      )
      const freshSummary = await fetchRadarSummary()
      setSummary(freshSummary)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui status laporan.')
    } finally {
      setBusyId(null)
    }
  }

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim() || !newSummary.trim()) return
    setCreatingPlan(true)
    try {
      const created = await createActionPlan({
        category: newCategory,
        title: newTitle.trim(),
        summary: newSummary.trim(),
        action_type: newType,
        status: 'direncanakan',
      })
      setActionItems((prev) => [created, ...prev])
      setNewTitle('')
      setNewSummary('')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan rencana aksi.')
    } finally {
      setCreatingPlan(false)
    }
  }

  const handleUpdatePlanStatus = async (id: string, nextStatus: ActionStatus) => {
    setBusyId(id)
    try {
      await updateActionPlanStatus(id, nextStatus)
      setActionItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)),
      )
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui status gerakan.')
    } finally {
      setBusyId(null)
    }
  }

  const handleExportCSV = () => {
    const header = [
      'Tanggal',
      'Kategori',
      'Lingkup',
      'Periode',
      'Urgensi',
      'Status',
      'Validasi Komunitas',
      'Deskripsi (Bebas PII)',
    ]
    const rows = approvedReports.map((r) => [
      formatDateID(r.created_at),
      CATEGORY_LABELS[r.category] ?? r.category,
      SCOPE_LABELS[r.scope] ?? r.scope,
      TIMEFRAME_LABELS[r.timeframe] ?? r.timeframe,
      r.urgency,
      REPORT_STATUS_LABELS[r.status],
      r.support_count,
      r.description,
    ])
    const csvContent = [header, ...rows]
      .map((line) => line.map(escapeCSV).join(','))
      .join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateSlug = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `laporan-radar-integritas-${dateSlug}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handlePrintReport = () => {
    if (activeTab !== 'cetak') {
      setActiveTab('cetak')
      setTimeout(() => window.print(), 150)
    } else {
      window.print()
    }
  }

  const handleLogout = () => {
    clearAdminSession()
    navigate('/masuk', { replace: true })
  }

  const navItems: {
    id: AdminTab
    label: string
    icon: typeof SolidDashboardIcon
    count?: number
  }[] = [
    { id: 'ringkasan', label: 'Ringkasan', icon: SolidDashboardIcon },
    { id: 'moderasi', label: 'Moderasi Laporan', icon: SolidClipboardIcon, count: counts.pending },
    { id: 'gerakan', label: 'Kelola Gerakan', icon: SolidMegaphoneIcon },
    { id: 'cetak', label: 'Cetak Laporan', icon: SolidPrinterIcon },
  ]

  return (
    <div className="flex h-screen overflow-hidden bg-[#F7F8FA] text-[#111318] print:block print:h-auto print:overflow-visible">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-black/25 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Fixed Full-Height Left Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex h-full w-64 shrink-0 flex-col border-r border-[#E5E7EB] bg-white transition-transform duration-150 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E5E7EB] px-5">
          <Link to="/">
            <BrandLogo size="sm" />
          </Link>
          <button
            type="button"
            aria-label="Tutup sidebar"
            onClick={() => setSidebarOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#525866] hover:bg-[#F7F8FA] lg:hidden"
          >
            <SolidCloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Admin Identity */}
        <div className="border-b border-[#E5E7EB] px-4 py-4">
          <div className="rounded-2xl border border-[#EEF0F4] bg-[#FAFBFD] px-3.5 py-2.5">
            <p className="truncate text-sm font-semibold text-[#111318]">
              {adminUser?.name ?? 'Tim Moderator'}
            </p>
            <p className="truncate text-xs text-[#868C98]">
              {adminUser?.email ?? 'moderator'}
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Menu dashboard" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id)
                  setSidebarOpen(false)
                }}
                className={`flex h-10 w-full items-center justify-between rounded-full px-3.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#FEF2F2] text-[#ED1E28]'
                    : 'text-[#525866] hover:bg-[#F7F8FA] hover:text-[#111318]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${isActive ? 'text-[#ED1E28]' : 'text-[#868C98]'}`}
                  />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="rounded-full bg-[#ED1E28] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white">
                    {item.count}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="space-y-1 border-t border-[#E5E7EB] px-3 py-4">
          <Link
            to="/"
            className="flex h-10 items-center gap-2.5 rounded-full px-3.5 text-sm font-medium text-[#525866] transition-colors hover:bg-[#F7F8FA] hover:text-[#111318]"
          >
            <SolidExternalIcon className="h-4 w-4 text-[#868C98]" />
            <span>Lihat situs publik</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-10 w-full items-center gap-2.5 rounded-full px-3.5 text-sm font-medium text-[#525866] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
          >
            <SolidLogoutIcon className="h-4 w-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Fluid Workspace */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden print:block print:h-auto print:overflow-visible">
        {/* Fixed Top Bar */}
        <header className="no-print z-30 flex h-16 shrink-0 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Buka navigasi dashboard"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111318] hover:bg-[#F7F8FA] lg:hidden"
            >
              <SolidMenuIcon className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-base font-semibold text-[#111318] sm:text-lg">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
              <p className="hidden text-xs text-[#868C98] sm:block">{todayFormatted}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="btn-glass-neutral min-h-[40px] px-4 py-1.5 text-xs sm:text-sm"
            >
              <SolidDownloadIcon className="h-4 w-4 text-[#ED1E28]" />
              <span className="hidden sm:inline">Unduh CSV</span>
            </button>

            <button
              type="button"
              onClick={handlePrintReport}
              className="btn-glass-red min-h-[40px] px-4 py-1.5 text-xs sm:text-sm"
            >
              <SolidPrinterIcon className="h-4 w-4" />
              <span>Cetak Laporan</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <div className="flex-1 overflow-y-auto print:overflow-visible">
          <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
            {error && (
              <div className="no-print mb-6 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
                {error}
              </div>
            )}

            {/* TAB 1: RINGKASAN (SmartHR Informative Analytics Style) */}
            {activeTab === 'ringkasan' && (
              <div className="space-y-6">
                {/* 4 KPI Cards with Mini Visual Bars */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#525866]">Total Laporan Masuk</p>
                      <span className="text-[11px] font-medium text-[#15803D]">Aktif</span>
                    </div>
                    <div className="mt-3 flex items-end justify-between">
                      <p className="text-3xl font-semibold tabular-nums tracking-[-0.02em] text-[#111318]">
                        {loading ? '0' : counts.total}
                      </p>
                      <div className="flex items-end gap-1" aria-hidden="true">
                        {[45, 70, 55, 90, 75, 100].map((h, i) => (
                          <span
                            key={i}
                            className="w-1.5 rounded-full bg-[#ED1E28]/80"
                            style={{ height: `${Math.round(h * 0.28)}px` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#525866]">Menunggu Moderasi</p>
                      <span className="text-[11px] font-medium text-[#ED1E28]">Antrean</span>
                    </div>
                    <div className="mt-3 flex items-end justify-between">
                      <p className="text-3xl font-semibold tabular-nums tracking-[-0.02em] text-[#ED1E28]">
                        {loading ? '0' : counts.pending}
                      </p>
                      <div className="flex items-end gap-1" aria-hidden="true">
                        {[30, 50, 80, 60, 40, 65].map((h, i) => (
                          <span
                            key={i}
                            className="w-1.5 rounded-full bg-[#F59E0B]/80"
                            style={{ height: `${Math.round(h * 0.28)}px` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#525866]">Laporan Disetujui</p>
                      <span className="text-[11px] font-medium text-[#525866]">Publik</span>
                    </div>
                    <div className="mt-3 flex items-end justify-between">
                      <p className="text-3xl font-semibold tabular-nums tracking-[-0.02em] text-[#111318]">
                        {loading ? '0' : counts.approved}
                      </p>
                      <div className="flex items-end gap-1" aria-hidden="true">
                        {[40, 55, 65, 80, 85, 95].map((h, i) => (
                          <span
                            key={i}
                            className="w-1.5 rounded-full bg-[#15803D]/80"
                            style={{ height: `${Math.round(h * 0.28)}px` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#525866]">Validasi Komunitas</p>
                      <span className="text-[11px] font-medium text-[#525866]">+1 Dukungan</span>
                    </div>
                    <div className="mt-3 flex items-end justify-between">
                      <p className="text-3xl font-semibold tabular-nums tracking-[-0.02em] text-[#111318]">
                        {loading ? '0' : counts.supports}
                      </p>
                      <div className="flex items-end gap-1" aria-hidden="true">
                        {[50, 60, 75, 70, 90, 100].map((h, i) => (
                          <span
                            key={i}
                            className="w-1.5 rounded-full bg-[#14171F]/80"
                            style={{ height: `${Math.round(h * 0.28)}px` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Capsule Bar Chart + Pending Quick Queue */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 xl:col-span-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-base font-semibold text-[#111318]">
                          Sebaran Kategori Laporan Disetujui
                        </h2>
                        <p className="mt-0.5 text-xs text-[#868C98]">
                          Kategori tertinggi ditandai merah sebagai prioritas gerakan kampus
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 h-72 w-full">
                      {loading ? (
                        <div className="flex h-full items-center justify-center text-sm text-[#868C98]">
                          Memuat grafik
                        </div>
                      ) : chartData.length === 0 ? (
                        <div className="flex h-full items-center justify-center text-sm text-[#868C98]">
                          Belum ada laporan disetujui
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={chartData}
                            margin={{ top: 22, right: 12, left: -16, bottom: 8 }}
                          >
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
                            <Bar dataKey="laporan" name="Laporan" radius={[10, 10, 10, 10]} maxBarSize={42}>
                              <LabelList
                                dataKey="laporan"
                                position="top"
                                style={{ fill: '#111318', fontSize: 12, fontWeight: 600 }}
                              />
                              {chartData.map((_, idx) => (
                                <Cell
                                  key={`admin-bar-${idx}`}
                                  fill={idx === 0 ? '#ED1E28' : idx === 1 ? '#14171F' : '#CBD5E1'}
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>

                  {/* Antrean Cepat */}
                  <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 xl:col-span-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-semibold text-[#111318]">Antrean Terbaru</h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('moderasi')}
                        className="text-xs font-semibold text-[#ED1E28] hover:text-[#B6252A]"
                      >
                        Lihat semua
                      </button>
                    </div>

                    <div className="mt-4 divide-y divide-[#EEF0F4]">
                      {pendingQueue.length === 0 ? (
                        <p className="py-10 text-center text-sm text-[#868C98]">
                          Semua laporan telah dimoderasi.
                        </p>
                      ) : (
                        pendingQueue.map((rep) => (
                          <div key={rep.id} className="py-3.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-[#111318]">
                                {CATEGORY_SHORT_LABELS[rep.category]}
                              </span>
                              <span className="tabular-nums text-[#868C98]">
                                {formatDateID(rep.created_at)}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#525866]">
                              {rep.description}
                            </p>
                            <div className="mt-2.5 flex gap-2">
                              <button
                                type="button"
                                disabled={busyId === rep.id}
                                onClick={() => handleModerate(rep.id, 'approved')}
                                className="btn-glass-red-sm h-8 px-3"
                              >
                                <SolidCheckCircleIcon className="h-3.5 w-3.5" />
                                <span>Setujui</span>
                              </button>
                              <button
                                type="button"
                                disabled={busyId === rep.id}
                                onClick={() => handleModerate(rep.id, 'rejected')}
                                className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#525866] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                              >
                                <SolidXCircleIcon className="h-3.5 w-3.5" />
                                <span>Tolak</span>
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Second Row: Area Trend + Segmented Scope Distribution */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 xl:col-span-7">
                    <h2 className="text-base font-semibold text-[#111318]">
                      Analisis Tren Laporan Mingguan
                    </h2>
                    <div className="mt-4 h-60 w-full">
                      {trendData.length === 0 ? (
                        <div className="flex h-full items-center justify-center text-sm text-[#868C98]">
                          Belum ada data tren
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={trendData} margin={{ top: 10, right: 12, left: -18, bottom: 4 }}>
                            <defs>
                              <linearGradient id="adminRedArea" x1="0" y1="0" x2="0" y2="1">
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
                              name="Laporan"
                              stroke="#ED1E28"
                              strokeWidth={2.5}
                              fill="url(#adminRedArea)"
                              dot={{ r: 4, fill: '#ED1E28', strokeWidth: 0 }}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>

                  <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 xl:col-span-5">
                    <h2 className="text-base font-semibold text-[#111318]">
                      Distribusi Lingkup Kejadian
                    </h2>
                    <p className="mt-0.5 text-xs text-[#868C98]">
                      Proporsi laporan disetujui per lingkungan kampus
                    </p>

                    {totalScopeCount > 0 ? (
                      <>
                        <div className="mt-5 flex h-4 w-full overflow-hidden rounded-full bg-[#EEF0F4]">
                          {scopeList.map((item, idx) => {
                            const pct = Math.round((item.report_count / totalScopeCount) * 100)
                            return (
                              <div
                                key={item.scope}
                                style={{
                                  width: `${pct}%`,
                                  backgroundColor: SCOPE_COLORS[idx % SCOPE_COLORS.length],
                                }}
                              />
                            )
                          })}
                        </div>

                        <div className="mt-5 space-y-3">
                          {scopeList.map((item, idx) => {
                            const pct = Math.round((item.report_count / totalScopeCount) * 100)
                            return (
                              <div
                                key={item.scope}
                                className="flex items-center justify-between text-sm"
                              >
                                <span className="flex items-center gap-2.5 text-[#525866]">
                                  <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{
                                      backgroundColor: SCOPE_COLORS[idx % SCOPE_COLORS.length],
                                    }}
                                  />
                                  <span>{SCOPE_LABELS[item.scope]}</span>
                                </span>
                                <span className="font-semibold tabular-nums text-[#111318]">
                                  {item.report_count} ({pct}%)
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      </>
                    ) : (
                      <p className="mt-8 text-sm text-[#868C98]">Belum ada data lingkup.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: MODERASI LAPORAN */}
            {activeTab === 'moderasi' && (
              <div className="space-y-4">
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { key: 'pending', label: `Menunggu (${counts.pending})` },
                        { key: 'approved', label: `Disetujui (${counts.approved})` },
                        { key: 'rejected', label: `Ditolak (${counts.rejected})` },
                        { key: '', label: `Semua (${counts.total})` },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.key || 'all'}
                        type="button"
                        onClick={() => setStatusFilter(item.key)}
                        className={`h-9 rounded-full px-4 text-xs font-medium tabular-nums transition-colors ${
                          statusFilter === item.key
                            ? 'bg-[#ED1E28] text-white'
                            : 'bg-[#F7F8FA] text-[#525866] hover:text-[#111318]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full sm:w-64">
                    <SolidSearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#868C98]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari laporan"
                      className="h-9 w-full rounded-full border border-[#E5E7EB] bg-[#F7F8FA] pl-10 pr-4 text-sm text-[#111318] focus:border-[#ED1E28] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Desktop Table */}
                <div className="hidden overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white md:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E7EB] bg-[#F7F8FA] text-xs font-semibold text-[#525866]">
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5">Kategori &amp; Lingkup</th>
                        <th className="px-4 py-3.5">Deskripsi</th>
                        <th className="px-4 py-3.5 text-right">Urgensi</th>
                        <th className="px-4 py-3.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF0F4]">
                      {filteredReports.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-10 text-center text-[#868C98]">
                            Tidak ada laporan yang cocok dengan filter ini.
                          </td>
                        </tr>
                      ) : (
                        filteredReports.map((rep) => (
                          <tr key={rep.id} className="hover:bg-[#FAFBFD]">
                            <td className="whitespace-nowrap px-4 py-3.5 align-top">
                              <span className="inline-flex items-center gap-2 text-xs font-medium text-[#111318]">
                                <span className={`h-2 w-2 rounded-full ${STATUS_DOT[rep.status]}`} />
                                {REPORT_STATUS_LABELS[rep.status]}
                              </span>
                              <p className="mt-1 text-xs tabular-nums text-[#868C98]">
                                {formatDateID(rep.created_at)}
                              </p>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 align-top">
                              <p className="font-medium text-[#111318]">
                                {CATEGORY_SHORT_LABELS[rep.category]}
                              </p>
                              <p className="mt-0.5 text-xs text-[#525866]">
                                {SCOPE_LABELS[rep.scope]} &middot; {TIMEFRAME_LABELS[rep.timeframe]}
                              </p>
                            </td>
                            <td className="max-w-md px-4 py-3.5 align-top">
                              <p className="leading-relaxed text-[#111318]">{rep.description}</p>
                              {rep.mode === 'bernama' && (
                                <p className="mt-1.5 text-xs text-[#525866]">
                                  Pelapor internal: {rep.reporter_name ?? '-'} (
                                  {rep.reporter_contact ?? 'tanpa kontak'})
                                </p>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-right align-top tabular-nums text-[#525866]">
                              {rep.urgency}/5
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-right align-top">
                              <div className="inline-flex gap-1.5">
                                {rep.status !== 'approved' && (
                                  <button
                                    type="button"
                                    disabled={busyId === rep.id}
                                    onClick={() => handleModerate(rep.id, 'approved')}
                                    className="btn-glass-red-sm h-8 px-3"
                                  >
                                    <SolidCheckCircleIcon className="h-3.5 w-3.5" />
                                    <span>Setujui</span>
                                  </button>
                                )}
                                {rep.status !== 'rejected' && (
                                  <button
                                    type="button"
                                    disabled={busyId === rep.id}
                                    onClick={() => handleModerate(rep.id, 'rejected')}
                                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2]"
                                  >
                                    <SolidXCircleIcon className="h-3.5 w-3.5" />
                                    <span>Tolak</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Stacked Cards */}
                <div className="space-y-3 md:hidden">
                  {filteredReports.map((rep) => (
                    <article
                      key={rep.id}
                      className="rounded-2xl border border-[#E5E7EB] bg-white p-4"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#111318]">
                          <span className={`h-2 w-2 rounded-full ${STATUS_DOT[rep.status]}`} />
                          {REPORT_STATUS_LABELS[rep.status]}
                        </span>
                        <span className="tabular-nums text-[#868C98]">
                          Urgensi {rep.urgency}/5
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-[#111318]">
                        {CATEGORY_SHORT_LABELS[rep.category]}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[#525866]">
                        {rep.description}
                      </p>
                      <div className="mt-3 flex gap-2 border-t border-[#EEF0F4] pt-3">
                        {rep.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={() => handleModerate(rep.id, 'approved')}
                            className="btn-glass-red-sm flex-1"
                          >
                            <SolidCheckCircleIcon className="h-3.5 w-3.5" />
                            <span>Setujui</span>
                          </button>
                        )}
                        {rep.status !== 'rejected' && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={() => handleModerate(rep.id, 'rejected')}
                            className="btn-glass-neutral min-h-[36px] flex-1 px-3 py-1 text-xs text-[#B91C1C]"
                          >
                            <SolidXCircleIcon className="h-3.5 w-3.5" />
                            <span>Tolak</span>
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: KELOLA GERAKAN */}
            {activeTab === 'gerakan' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleCreatePlan}
                  className="space-y-4 rounded-3xl border border-[#E5E7EB] bg-white p-6 lg:col-span-4"
                >
                  <h2 className="text-base font-semibold text-[#111318]">
                    Tambah Rencana Aksi
                  </h2>

                  <div>
                    <label className="block text-xs font-medium text-[#111318]">
                      Kategori terkait
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as IssueCategory)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#D1D5DB] bg-white px-3 text-sm"
                    >
                      {(Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((k) => (
                        <option key={k} value={k}>
                          {CATEGORY_LABELS[k]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#111318]">Tipe</label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as ActionType)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#D1D5DB] bg-white px-3 text-sm"
                    >
                      <option value="gerakan">Gerakan sosial</option>
                      <option value="edukasi">Konten edukasi</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#111318]">Judul</label>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Sosialisasi etika penggunaan AI"
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#D1D5DB] px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#111318]">
                      Ringkasan
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={newSummary}
                      onChange={(e) => setNewSummary(e.target.value)}
                      placeholder="Uraikan langkah aksi yang direncanakan."
                      className="mt-1 w-full rounded-xl border border-[#D1D5DB] p-3 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={creatingPlan}
                    className="btn-glass-red w-full"
                  >
                    <SolidPlusIcon className="h-4 w-4" />
                    <span>{creatingPlan ? 'Menyimpan...' : 'Simpan Rencana'}</span>
                  </button>
                </form>

                <div className="space-y-3 lg:col-span-8">
                  {actionItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[#E5E7EB] bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#ED1E28]">
                          {CATEGORY_SHORT_LABELS[item.category]}
                        </span>
                        <select
                          aria-label={`Status ${item.title}`}
                          disabled={busyId === item.id}
                          value={item.status}
                          onChange={(e) =>
                            handleUpdatePlanStatus(item.id, e.target.value as ActionStatus)
                          }
                          className="h-9 rounded-full border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 text-xs font-medium text-[#111318]"
                        >
                          {(Object.keys(ACTION_STATUS_LABELS) as ActionStatus[]).map((st) => (
                            <option key={st} value={st}>
                              {ACTION_STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-[#111318]">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#525866]">{item.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: CETAK LAPORAN */}
            {activeTab === 'cetak' && (
              <div className="mx-auto max-w-4xl rounded-3xl border border-[#E5E7EB] bg-white p-6 sm:p-10 print:border-none print:p-0">
                <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-semibold text-[#ED1E28]">
                      RadarIntegritas, Universitas Telkom Purwokerto
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#111318]">
                      Laporan Rekapitulasi Isu Integritas Kampus
                    </h2>
                    <p className="mt-1 text-sm text-[#525866]">
                      Dokumen agregat bebas identitas pribadi untuk bahan evaluasi dan gerakan sosial
                    </p>
                  </div>
                  <div className="text-xs text-[#525866] sm:text-right">
                    <p>Tanggal cetak: {todayFormatted}</p>
                    <p>Dicetak oleh: {adminUser?.name ?? 'Tim Moderator'}</p>
                  </div>
                </div>

                <div className="print-break-avoid mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-xl border border-[#E5E7EB] p-4">
                    <p className="text-xs text-[#525866]">Laporan disetujui</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-[#111318]">
                      {counts.approved}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E7EB] p-4">
                    <p className="text-xs text-[#525866]">Menunggu moderasi</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-[#111318]">
                      {counts.pending}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E7EB] p-4">
                    <p className="text-xs text-[#525866]">Validasi komunitas</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-[#111318]">
                      {counts.supports}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E7EB] p-4">
                    <p className="text-xs text-[#525866]">Rencana gerakan</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-[#111318]">
                      {actionItems.length}
                    </p>
                  </div>
                </div>

                <div className="print-break-avoid mt-8">
                  <h3 className="text-base font-semibold text-[#111318]">
                    Rekapitulasi per kategori
                  </h3>
                  <table className="mt-3 w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-y border-[#E5E7EB] bg-[#F7F8FA] text-xs font-semibold text-[#525866]">
                        <th className="px-3 py-2.5">Kategori isu</th>
                        <th className="px-3 py-2.5 text-right">Laporan disetujui</th>
                        <th className="px-3 py-2.5 text-right">Validasi +1</th>
                        <th className="px-3 py-2.5 text-right">Prioritas</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF0F4]">
                      {(summary?.categories ?? []).map((cat) => (
                        <tr key={cat.category}>
                          <td className="px-3 py-2.5 text-[#111318]">
                            {CATEGORY_LABELS[cat.category] ?? cat.category}
                          </td>
                          <td className="px-3 py-2.5 text-right tabular-nums text-[#111318]">
                            {cat.report_count}
                          </td>
                          <td className="px-3 py-2.5 text-right tabular-nums text-[#525866]">
                            {cat.support_total}
                          </td>
                          <td className="px-3 py-2.5 text-right text-xs text-[#525866]">
                            {cat.is_priority ? 'Prioritas' : 'Normal'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-8">
                  <h3 className="text-base font-semibold text-[#111318]">
                    Daftar ringkasan laporan disetujui (bebas identitas)
                  </h3>
                  <div className="mt-3 divide-y divide-[#EEF0F4] border-y border-[#E5E7EB]">
                    {approvedReports.map((rep, idx) => (
                      <div key={rep.id} className="print-break-avoid py-3 text-sm">
                        <div className="flex flex-wrap justify-between gap-2 text-xs text-[#525866]">
                          <span className="font-semibold text-[#111318]">
                            {idx + 1}. {CATEGORY_SHORT_LABELS[rep.category]} ({SCOPE_LABELS[rep.scope]})
                          </span>
                          <span className="tabular-nums">
                            {formatDateID(rep.created_at)} &middot; Urgensi {rep.urgency}/5 &middot;{' '}
                            {rep.support_count} validasi
                          </span>
                        </div>
                        <p className="mt-1 leading-relaxed text-[#525866]">{rep.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

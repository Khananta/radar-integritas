import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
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
import {
  SolidArrowRightIcon,
  SolidBarChartIcon,
  SolidCheckCircleIcon,
  SolidMegaphoneIcon,
  SolidShieldIcon,
  SolidThumbsUpIcon,
  SolidTicketIcon,
} from '../components/ui/SolidIcons'
import { fetchRadarSummary } from '../lib/api'
import {
  CATEGORY_SHORT_LABELS,
  type IssueCategory,
  type RadarSummary,
} from '../types'

const FEATURES = [
  {
    icon: SolidShieldIcon,
    title: 'Mode anonim tanpa IP',
    desc: 'Kirim laporan tanpa nama, NIM, maupun email. Server tidak menyimpan alamat IP pelapor.',
  },
  {
    icon: SolidTicketIcon,
    title: 'Kode pelacakan status',
    desc: 'Setiap laporan menghasilkan kode unik agar Anda dapat memantau status moderasinya kapan saja.',
  },
  {
    icon: SolidBarChartIcon,
    title: 'Grafik tren agregat',
    desc: 'Laporan terverifikasi diolah menjadi visualisasi data untuk memetakan pola kecurangan kampus.',
  },
  {
    icon: SolidMegaphoneIcon,
    title: 'Landasan gerakan nyata',
    desc: 'Isu prioritas diterjemahkan menjadi kampanye literasi Pancasila dan perbaikan tata kelola.',
  },
]

const PROCESS_STEPS = [
  'Kirim laporan anonim atau bernama melalui formulir terstruktur',
  'Simpan kode laporan unik untuk memantau progres secara mandiri',
  'Moderator menyaring spam dan memastikan laporan bebas doxxing',
  'Data masuk ke radar publik dan menjadi dasar aksi sosial kampus',
]

export function Home() {
  const [summary, setSummary] = useState<RadarSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchRadarSummary()
      .then((data) => {
        if (active) setSummary(data)
      })
      .catch(() => {
        // Fallback aman saat server sedang offline
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const chartData =
    summary?.categories.slice(0, 6).map((item) => ({
      name: CATEGORY_SHORT_LABELS[item.category as IssueCategory] ?? item.category,
      laporan: item.report_count,
    })) ?? []

  const topCategoryLabel = summary?.top_category
    ? (CATEGORY_SHORT_LABELS[summary.top_category as IssueCategory] ?? summary.top_category)
    : 'Belum ada data'

  return (
    <div className="bg-white">
      {/* Hero Section (Logamax Architectural Style) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#FAFBFD] to-[#F4F6F9] pb-14 pt-12 sm:pb-20 sm:pt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#111318] sm:text-[50px]">
                Pemetaan Isu Integritas{' '}
                <span className="text-[#ED1E28]">Tanpa Rasa Takut</span> atau{' '}
                <span className="text-[#ED1E28]">Stigma</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#525866]">
                Kanal pelaporan aman mahasiswa Universitas Telkom Purwokerto untuk
                mengubah temuan kecurangan akademik menjadi data agregat yang mendorong
                perubahan nyata.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link to="/lapor" className="btn-glass-red w-full sm:w-auto">
                  <span>Lapor Isu Sekarang</span>
                  <SolidArrowRightIcon className="h-4 w-4" />
                </Link>

                <Link to="/cek-laporan" className="btn-glass-neutral w-full sm:w-auto">
                  <SolidTicketIcon className="h-4 w-4 text-[#ED1E28]" />
                  <span>Cek Kode Laporan</span>
                </Link>
              </div>
            </div>

            {/* Right Quick Status Preview */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-[0_18px_40px_-20px_rgba(17,19,24,0.12)]">
                <div className="flex items-center justify-between border-b border-[#EEF0F4] pb-4">
                  <span className="text-sm font-semibold text-[#111318]">
                    Isu Paling Banyak Dilaporkan
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ED1E28]">
                    <span className="h-2 w-2 rounded-full bg-[#ED1E28]" />
                    Data Langsung
                  </span>
                </div>
                <p className="mt-4 text-xl font-semibold text-[#111318]">
                  {loading ? 'Memuat data' : topCategoryLabel}
                </p>
                <p className="mt-1 text-sm text-[#525866]">
                  Berdasarkan laporan terverifikasi bebas identitas pribadi yang masuk ke
                  RadarIntegritas.
                </p>
                <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#F7F8FA] px-4 py-3 text-sm">
                  <span className="text-[#525866]">Validasi kolektif (+1)</span>
                  <span className="font-semibold tabular-nums text-[#111318]">
                    {loading ? '0' : (summary?.total_supports ?? 0)} dukungan
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Card Hero Highlight Row (Logamax Signature) */}
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Dark Charcoal Card */}
            <div className="flex flex-col justify-between rounded-2xl bg-[#14171F] p-6 text-white shadow-[0_14px_32px_-16px_rgba(17,19,24,0.45)] md:col-span-4">
              <div>
                <p className="text-4xl font-semibold tabular-nums tracking-[-0.03em]">
                  {loading ? '0' : `${summary?.total_reports ?? 0}+`}
                </p>
                <p className="mt-1 text-sm font-medium text-white/90">
                  Laporan terverifikasi
                </p>
              </div>
              <p className="mt-6 text-xs leading-relaxed text-white/65">
                Seluruh laporan disaring oleh moderator untuk memastikan bebas nama
                individu maupun NIM.
              </p>
            </div>

            {/* White Standards Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6 md:col-span-4">
              <div className="flex items-start justify-between">
                <p className="text-sm font-semibold text-[#111318]">
                  Standar Privasi &amp; Etika
                </p>
                <SolidShieldIcon className="h-5 w-5 text-[#ED1E28]" />
              </div>
              <div className="mt-6 flex flex-wrap gap-x-3 gap-y-1.5 text-xs font-medium text-[#525866]">
                <span>Anonim Penuh</span>
                <span className="text-[#ED1E28]">&middot;</span>
                <span>Anti-Doxxing</span>
                <span className="text-[#ED1E28]">&middot;</span>
                <span>Anti-Spam PoW</span>
                <span className="text-[#ED1E28]">&middot;</span>
                <span>Data Agregat</span>
              </div>
            </div>

            {/* White Process Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6 md:col-span-4">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#ED1E28]">Lapor</span>
                <span className="h-px flex-1 bg-[#E5E7EB] mx-2" />
                <span className="text-[#111318]">Moderasi</span>
                <span className="h-px flex-1 bg-[#E5E7EB] mx-2" />
                <span className="text-[#525866]">Gerakan</span>
              </div>
              <p className="mt-6 text-sm leading-relaxed text-[#525866]">
                Kontrol penuh di setiap tahap dengan kode pelacakan transparan bagi
                pelapor.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Feature Grid */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <h2 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111318] sm:text-[34px]">
                Kanal Pelaporan Cerdas untuk Kampus Berintegritas
              </h2>
            </div>
            <Link to="/lapor" className="btn-glass-red w-full sm:w-auto">
              <span>Kirim Laporan</span>
              <SolidArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-[#EEF0F4] bg-[#FAFBFD] p-6 transition-colors hover:border-[#E2E6EC] hover:bg-white"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#ED1E28]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-[#111318]">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525866]">
                    {feat.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Informative Chart + End-to-End Process (Logamax Bottom Split) */}
      <section className="bg-[#F7F8FA] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Capsule Bar Chart */}
            <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#111318]">
                    Sebaran Kategori Isu Aktif
                  </h2>
                  <p className="mt-1 text-sm text-[#525866]">
                    Jumlah laporan yang telah disetujui per kategori
                  </p>
                </div>
                <Link
                  to="/radar"
                  className="text-sm font-medium text-[#ED1E28] hover:text-[#B6252A]"
                >
                  Lihat radar lengkap
                </Link>
              </div>

              <div className="mt-6 h-72 w-full">
                {loading ? (
                  <div className="flex h-full items-center justify-center text-sm text-[#868C98]">
                    Memuat grafik sebaran
                  </div>
                ) : chartData.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-[#868C98]">
                    Belum ada laporan disetujui
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 22, right: 12, left: -18, bottom: 8 }}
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
                            key={`cell-${idx}`}
                            fill={idx === 0 ? '#ED1E28' : idx === 1 ? '#1E293B' : '#CBD5E1'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* End-to-End Process Card */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white p-6 sm:p-8 lg:col-span-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full opacity-35 blur-2xl"
                style={{
                  background: 'radial-gradient(circle, #ED1E28 0%, transparent 70%)',
                }}
              />
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#111318]">
                  Alur Penanganan Menyeluruh
                </h2>
                <ul className="mt-6 space-y-5">
                  {PROCESS_STEPS.map((text, idx) => (
                    <li key={idx} className="flex items-start gap-3.5">
                      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#ED1E28]" />
                      <span className="text-sm leading-relaxed text-[#525866]">{text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-10 mt-8 flex items-center justify-between border-t border-[#EEF0F4] pt-5">
                <span className="text-sm font-medium text-[#111318]">
                  Mulai berkontribusi
                </span>
                <Link
                  to="/lapor"
                  aria-label="Lapor Isu"
                  className="btn-glass-red h-11 w-11 px-0"
                >
                  <SolidArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Metric Strip */}
          <div className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:grid-cols-4">
            <div className="flex items-center gap-3">
              <SolidCheckCircleIcon className="h-6 w-6 shrink-0 text-[#ED1E28]" />
              <div>
                <p className="text-xl font-semibold tabular-nums text-[#111318]">
                  {loading ? '0' : (summary?.total_reports ?? 0)}
                </p>
                <p className="text-xs text-[#525866]">Laporan disetujui</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <SolidThumbsUpIcon className="h-6 w-6 shrink-0 text-[#ED1E28]" />
              <div>
                <p className="text-xl font-semibold tabular-nums text-[#111318]">
                  {loading ? '0' : (summary?.total_supports ?? 0)}
                </p>
                <p className="text-xs text-[#525866]">Validasi komunitas</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <SolidBarChartIcon className="h-6 w-6 shrink-0 text-[#ED1E28]" />
              <div>
                <p className="text-xl font-semibold tabular-nums text-[#111318]">
                  {loading ? '0' : (summary?.priority_count ?? 0)}
                </p>
                <p className="text-xs text-[#525866]">Kategori prioritas</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <SolidShieldIcon className="h-6 w-6 shrink-0 text-[#ED1E28]" />
              <div>
                <p className="text-xl font-semibold tabular-nums text-[#111318]">100%</p>
                <p className="text-xs text-[#525866]">Bebas PII di publik</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

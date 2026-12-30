export type ReportMode = 'anonim' | 'bernama'

export type ReportStatus = 'pending' | 'approved' | 'rejected'

export type IssueCategory =
  | 'ai_tanpa_transparansi'
  | 'free_rider'
  | 'joki_tugas'
  | 'plagiarisme_kode'
  | 'titip_absen'
  | 'manipulasi_sistem'
  | 'penyalahgunaan_dana'
  | 'nepotisme_ketidakadilan'
  | 'lainnya'

export type IssueScope = 'kelas' | 'laboratorium' | 'organisasi' | 'layanan_kampus'

export type IssueTimeframe = 'minggu_ini' | 'bulan_ini' | 'semester_ini'

export type ActionStatus = 'direncanakan' | 'berjalan' | 'selesai'

export type ActionType = 'gerakan' | 'edukasi'

export interface PublicReport {
  id: string
  mode: ReportMode
  category: IssueCategory
  scope: IssueScope
  timeframe: IssueTimeframe
  urgency: number
  description: string
  support_count: number
  created_at: string
}

export interface TrackedReport {
  tracking_code: string
  status: ReportStatus
  category: IssueCategory
  scope: IssueScope
  timeframe: IssueTimeframe
  urgency: number
  support_count: number
  created_at: string
  updated_at: string
}

export interface AdminReport extends PublicReport {
  reporter_name: string | null
  reporter_contact: string | null
  status: ReportStatus
}

export interface AdminUser {
  id: string
  email: string
  name: string
}

export interface CreateReportPayload {
  mode: ReportMode
  reporter_name?: string
  reporter_contact?: string
  category: IssueCategory
  scope: IssueScope
  timeframe: IssueTimeframe
  urgency: number
  description: string
  website_url?: string
  pow_timestamp: number
  pow_nonce: string
}

export interface CreateActionPlanPayload {
  category: IssueCategory
  title: string
  summary: string
  action_type: ActionType
  status: ActionStatus
}

export interface CategoryStat {
  category: IssueCategory
  report_count: number
  support_total: number
  is_priority: boolean
}

export interface ScopeStat {
  scope: IssueScope
  report_count: number
}

export interface WeeklyTrend {
  week_label: string
  report_count: number
}

export interface RadarSummary {
  total_reports: number
  total_supports: number
  top_category: IssueCategory | ''
  priority_count: number
  categories: CategoryStat[]
  scopes: ScopeStat[]
  weekly_trends: WeeklyTrend[]
}

export interface ActionItem {
  id: string
  category: IssueCategory
  title: string
  summary: string
  action_type: ActionType
  status: ActionStatus
  created_at: string
  updated_at: string
}

export const CATEGORY_LABELS: Record<IssueCategory, string> = {
  ai_tanpa_transparansi: 'Penggunaan AI tanpa transparansi',
  free_rider: 'Free-rider kerja kelompok',
  joki_tugas: 'Jasa joki tugas atau ujian',
  plagiarisme_kode: 'Menyalin kode atau karya tanpa izin',
  titip_absen: 'Titip absen perkuliahan',
  manipulasi_sistem: 'Manipulasi sistem atau data kampus',
  penyalahgunaan_dana: 'Pungli atau penyalahgunaan dana organisasi',
  nepotisme_ketidakadilan: 'Nepotisme atau ketidakadilan penilaian',
  lainnya: 'Lainnya',
}

export const CATEGORY_SHORT_LABELS: Record<IssueCategory, string> = {
  ai_tanpa_transparansi: 'AI Tanpa Transparansi',
  free_rider: 'Free-Rider',
  joki_tugas: 'Joki Tugas',
  plagiarisme_kode: 'Salin Kode',
  titip_absen: 'Titip Absen',
  manipulasi_sistem: 'Manipulasi Sistem',
  penyalahgunaan_dana: 'Dana Organisasi',
  nepotisme_ketidakadilan: 'Nepotisme',
  lainnya: 'Lainnya',
}

export const SCOPE_LABELS: Record<IssueScope, string> = {
  kelas: 'Kelas',
  laboratorium: 'Laboratorium',
  organisasi: 'Organisasi',
  layanan_kampus: 'Layanan Kampus',
}

export const TIMEFRAME_LABELS: Record<IssueTimeframe, string> = {
  minggu_ini: 'Minggu ini',
  bulan_ini: 'Bulan ini',
  semester_ini: 'Semester ini',
}

export const ACTION_STATUS_LABELS: Record<ActionStatus, string> = {
  direncanakan: 'Direncanakan',
  berjalan: 'Berjalan',
  selesai: 'Selesai',
}

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  pending: 'Menunggu Moderasi',
  approved: 'Disetujui & Tayang',
  rejected: 'Ditolak',
}

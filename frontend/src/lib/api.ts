import type {
  ActionItem,
  ActionStatus,
  AdminReport,
  AdminUser,
  CreateActionPlanPayload,
  CreateReportPayload,
  PublicReport,
  RadarSummary,
  ReportStatus,
  TrackedReport,
} from '../types'

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8081'
const TOKEN_KEY = 'radar_admin_token'
const USER_KEY = 'radar_admin_user'

export function getAdminToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function getAdminUser(): AdminUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AdminUser) : null
  } catch {
    return null
  }
}

export function setAdminSession(token: string, admin: AdminUser): void {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(admin))
}

export function clearAdminSession(): void {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

/**
 * Menyelesaikan Proof-of-Work SHA-256 ringan (prefix "000") di sisi browser
 * untuk mencegah bot spam/DDoS tanpa memerlukan login atau menyimpan IP.
 */
export async function solveProofOfWork(): Promise<{ timestamp: number; nonce: string }> {
  const timestamp = Math.floor(Date.now() / 1000)
  const encoder = new TextEncoder()
  let counter = 0

  while (counter < 200000) {
    const nonce = counter.toString(36)
    const data = encoder.encode(`${timestamp}:${nonce}`)
    const digest = await crypto.subtle.digest('SHA-256', data)
    const bytes = new Uint8Array(digest)
    // "000" dalam hex berarti byte[0] == 0 dan nibble atas byte[1] == 0
    if (bytes[0] === 0 && (bytes[1] & 0xf0) === 0) {
      return { timestamp, nonce }
    }
    counter++
  }

  return { timestamp, nonce: '0' }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const { headers: customHeaders, ...restOptions } = options ?? {}

  const response = await fetch(`${API_BASE}${path}`, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(customHeaders ?? {}),
    },
  })

  const body = (await response.json().catch(() => ({}))) as {
    data?: T
    error?: string
    message?: string
  }

  if (!response.ok) {
    throw new Error(body.error ?? 'Terjadi kesalahan saat menghubungi server.')
  }

  return body.data as T
}

function authHeaders(): Record<string, string> {
  const token = getAdminToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export function fetchRadarSummary(params?: {
  scope?: string
  timeframe?: string
}): Promise<RadarSummary> {
  const query = new URLSearchParams()
  if (params?.scope) query.set('scope', params.scope)
  if (params?.timeframe) query.set('timeframe', params.timeframe)
  const qs = query.toString()
  return request<RadarSummary>(`/api/v1/radar/summary${qs ? `?${qs}` : ''}`)
}

export function fetchPublicReports(params?: {
  category?: string
  scope?: string
  timeframe?: string
}): Promise<PublicReport[]> {
  const query = new URLSearchParams()
  if (params?.category) query.set('category', params.category)
  if (params?.scope) query.set('scope', params.scope)
  if (params?.timeframe) query.set('timeframe', params.timeframe)
  const qs = query.toString()
  return request<PublicReport[]>(`/api/v1/reports/public${qs ? `?${qs}` : ''}`)
}

export function submitReport(
  payload: CreateReportPayload,
): Promise<{ id: string; tracking_code: string; status: string }> {
  return request<{ id: string; tracking_code: string; status: string }>('/api/v1/reports', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function trackReportByCode(code: string): Promise<TrackedReport> {
  return request<TrackedReport>(`/api/v1/reports/track/${encodeURIComponent(code.trim())}`)
}

export function validateReport(
  reportId: string,
): Promise<{ report_id: string; support_count: number }> {
  return request<{ report_id: string; support_count: number }>('/api/v1/validations', {
    method: 'POST',
    body: JSON.stringify({ report_id: reportId }),
  })
}

export function fetchActionPlans(): Promise<ActionItem[]> {
  return request<ActionItem[]>('/api/v1/action-plans')
}

export function adminLogin(
  email: string,
  password: string,
): Promise<{ token: string; admin: AdminUser }> {
  return request<{ token: string; admin: AdminUser }>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function fetchAdminReports(status?: string): Promise<AdminReport[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : ''
  return request<AdminReport[]>(`/api/v1/admin/reports${qs}`, {
    headers: authHeaders(),
  })
}

export function updateReportStatus(
  id: string,
  status: ReportStatus,
): Promise<{ id: string; status: ReportStatus }> {
  return request<{ id: string; status: ReportStatus }>(
    `/api/v1/admin/reports/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    },
  )
}

export function createActionPlan(
  payload: CreateActionPlanPayload,
): Promise<ActionItem> {
  return request<ActionItem>('/api/v1/admin/action-plans', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  })
}

export function updateActionPlanStatus(
  id: string,
  status: ActionStatus,
): Promise<{ id: string; status: ActionStatus }> {
  return request<{ id: string; status: ActionStatus }>(
    `/api/v1/admin/action-plans/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    },
  )
}

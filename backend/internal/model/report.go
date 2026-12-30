package model

import "time"

// Daftar enum yang valid sesuai skema PostgreSQL dan PRD.
var ValidCategories = map[string]bool{
	"ai_tanpa_transparansi":   true,
	"free_rider":              true,
	"joki_tugas":              true,
	"plagiarisme_kode":        true,
	"titip_absen":             true,
	"manipulasi_sistem":       true,
	"penyalahgunaan_dana":     true,
	"nepotisme_ketidakadilan": true,
	"lainnya":                 true,
}

var ValidScopes = map[string]bool{
	"kelas":          true,
	"laboratorium":   true,
	"organisasi":     true,
	"layanan_kampus": true,
}

var ValidTimeframes = map[string]bool{
	"minggu_ini":   true,
	"bulan_ini":    true,
	"semester_ini": true,
}

var ValidModes = map[string]bool{
	"anonim":  true,
	"bernama": true,
}

// PublicReport merepresentasikan laporan yang aman ditampilkan ke publik (tanpa PII pelapor).
type PublicReport struct {
	ID           string    `json:"id"`
	Mode         string    `json:"mode"`
	Category     string    `json:"category"`
	Scope        string    `json:"scope"`
	Timeframe    string    `json:"timeframe"`
	Urgency      int       `json:"urgency"`
	Description  string    `json:"description"`
	SupportCount int       `json:"support_count"`
	CreatedAt    time.Time `json:"created_at"`
}

// TrackReportResponse adalah respons publik pengecekan status berdasarkan kode laporan (bebas PII).
type TrackReportResponse struct {
	TrackingCode string    `json:"tracking_code"`
	Status       string    `json:"status"`
	Category     string    `json:"category"`
	Scope        string    `json:"scope"`
	Timeframe    string    `json:"timeframe"`
	Urgency      int       `json:"urgency"`
	SupportCount int       `json:"support_count"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// CreateReportRequest adalah payload pengiriman laporan baru beserta field anti-spam.
type CreateReportRequest struct {
	Mode            string  `json:"mode"`
	ReporterName    *string `json:"reporter_name"`
	ReporterContact *string `json:"reporter_contact"`
	Category        string  `json:"category"`
	Scope           string  `json:"scope"`
	Timeframe       string  `json:"timeframe"`
	Urgency         int     `json:"urgency"`
	Description     string  `json:"description"`
	Honeypot        string  `json:"website_url"`
	PowTimestamp    int64   `json:"pow_timestamp"`
	PowNonce        string  `json:"pow_nonce"`
}

// ValidateReportRequest adalah payload untuk "+1 Saya Juga Melihat Ini".
type ValidateReportRequest struct {
	ReportID string `json:"report_id"`
}

// CategoryStat menyimpan statistik agregat per kategori.
type CategoryStat struct {
	Category     string `json:"category"`
	ReportCount  int    `json:"report_count"`
	SupportTotal int    `json:"support_total"`
	IsPriority   bool   `json:"is_priority"`
}

// ScopeStat menyimpan sebaran laporan berdasarkan lingkup kejadian.
type ScopeStat struct {
	Scope       string `json:"scope"`
	ReportCount int    `json:"report_count"`
}

// WeeklyTrend menyimpan jumlah laporan disetujui per minggu.
type WeeklyTrend struct {
	WeekLabel   string `json:"week_label"`
	ReportCount int    `json:"report_count"`
}

// RadarSummary adalah ringkasan agregat untuk dashboard publik & admin.
type RadarSummary struct {
	TotalReports  int            `json:"total_reports"`
	TotalSupports int            `json:"total_supports"`
	TopCategory   string         `json:"top_category"`
	PriorityCount int            `json:"priority_count"`
	Categories    []CategoryStat `json:"categories"`
	Scopes        []ScopeStat    `json:"scopes"`
	WeeklyTrends  []WeeklyTrend  `json:"weekly_trends"`
}

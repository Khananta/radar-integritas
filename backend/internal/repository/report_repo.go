package repository

import (
	"context"
	"crypto/rand"
	"fmt"
	"math/big"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"radar-integritas/backend/internal/model"
)

const codeAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

func generateTrackingCode() string {
	b := make([]byte, 6)
	maxIdx := big.NewInt(int64(len(codeAlphabet)))
	for i := range b {
		n, err := rand.Int(rand.Reader, maxIdx)
		if err != nil {
			b[i] = codeAlphabet[i%len(codeAlphabet)]
		} else {
			b[i] = codeAlphabet[n.Int64()]
		}
	}
	return fmt.Sprintf("RI-%d-%s", time.Now().Year(), string(b))
}

// ReportRepository menangani operasi database untuk tabel reports.
type ReportRepository struct {
	db *pgxpool.Pool
}

// NewReportRepository membuat instance ReportRepository baru.
func NewReportRepository(db *pgxpool.Pool) *ReportRepository {
	return &ReportRepository{db: db}
}

// Create menyimpan laporan baru dengan status selalu dipaksa 'pending' dan menghasilkan tracking_code.
func (r *ReportRepository) Create(ctx context.Context, req model.CreateReportRequest) (string, string, error) {
	var reporterName *string
	var reporterContact *string

	// Pastikan identitas kosong mutlak pada mode anonim (Privacy by Design).
	if req.Mode == "bernama" {
		if req.ReporterName != nil && strings.TrimSpace(*req.ReporterName) != "" {
			v := strings.TrimSpace(*req.ReporterName)
			reporterName = &v
		}
		if req.ReporterContact != nil && strings.TrimSpace(*req.ReporterContact) != "" {
			v := strings.TrimSpace(*req.ReporterContact)
			reporterContact = &v
		}
	}

	trackingCode := generateTrackingCode()
	var id string
	query := `
		INSERT INTO reports (
			tracking_code, mode, reporter_name, reporter_contact,
			category, scope, timeframe, urgency, description, status
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending')
		RETURNING id::text
	`
	err := r.db.QueryRow(
		ctx, query,
		trackingCode, req.Mode, reporterName, reporterContact,
		req.Category, req.Scope, req.Timeframe, req.Urgency, strings.TrimSpace(req.Description),
	).Scan(&id)
	if err != nil {
		return "", "", err
	}

	return id, trackingCode, nil
}

// FindByTrackingCode mencari status laporan berdasarkan kode laporan (tanpa PII).
func (r *ReportRepository) FindByTrackingCode(ctx context.Context, code string) (model.TrackReportResponse, error) {
	var item model.TrackReportResponse
	query := `
		SELECT tracking_code, status, category, scope, timeframe, urgency, support_count, created_at, updated_at
		FROM reports
		WHERE UPPER(tracking_code) = UPPER($1)
	`
	err := r.db.QueryRow(ctx, query, strings.TrimSpace(code)).Scan(
		&item.TrackingCode, &item.Status, &item.Category, &item.Scope,
		&item.Timeframe, &item.Urgency, &item.SupportCount,
		&item.CreatedAt, &item.UpdatedAt,
	)
	return item, err
}

// ListPublic mengambil laporan berstatus 'approved' tanpa mengekspos kolom identitas pelapor.
func (r *ReportRepository) ListPublic(ctx context.Context, category, scope, timeframe string, limit int) ([]model.PublicReport, error) {
	if limit <= 0 || limit > 100 {
		limit = 50
	}

	conditions := []string{"status = 'approved'"}
	args := []any{}
	argIdx := 1

	if category != "" {
		conditions = append(conditions, fmt.Sprintf("category = $%d", argIdx))
		args = append(args, category)
		argIdx++
	}
	if scope != "" {
		conditions = append(conditions, fmt.Sprintf("scope = $%d", argIdx))
		args = append(args, scope)
		argIdx++
	}
	if timeframe != "" {
		conditions = append(conditions, fmt.Sprintf("timeframe = $%d", argIdx))
		args = append(args, timeframe)
		argIdx++
	}

	args = append(args, limit)
	query := fmt.Sprintf(`
		SELECT id::text, mode, category, scope, timeframe, urgency, description, support_count, created_at
		FROM reports
		WHERE %s
		ORDER BY created_at DESC
		LIMIT $%d
	`, strings.Join(conditions, " AND "), argIdx)

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	reports := []model.PublicReport{}
	for rows.Next() {
		var item model.PublicReport
		if err := rows.Scan(
			&item.ID, &item.Mode, &item.Category, &item.Scope,
			&item.Timeframe, &item.Urgency, &item.Description,
			&item.SupportCount, &item.CreatedAt,
		); err != nil {
			return nil, err
		}
		reports = append(reports, item)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return reports, nil
}

// IncrementSupport menambah support_count (+1) pada laporan yang sudah disetujui.
func (r *ReportRepository) IncrementSupport(ctx context.Context, reportID string) (int, error) {
	var newCount int
	query := `
		UPDATE reports
		SET support_count = support_count + 1, updated_at = NOW()
		WHERE id::text = $1 AND status = 'approved'
		RETURNING support_count
	`
	err := r.db.QueryRow(ctx, query, reportID).Scan(&newCount)
	if err != nil {
		return 0, err
	}
	return newCount, nil
}

// GetSummary menghasilkan statistik agregat untuk dashboard publik dan admin.
func (r *ReportRepository) GetSummary(ctx context.Context, scope, timeframe string) (model.RadarSummary, error) {
	summary := model.RadarSummary{
		Categories:   []model.CategoryStat{},
		Scopes:       []model.ScopeStat{},
		WeeklyTrends: []model.WeeklyTrend{},
	}

	conditions := []string{"status = 'approved'"}
	args := []any{}
	argIdx := 1

	if scope != "" {
		conditions = append(conditions, fmt.Sprintf("scope = $%d", argIdx))
		args = append(args, scope)
		argIdx++
	}
	if timeframe != "" {
		conditions = append(conditions, fmt.Sprintf("timeframe = $%d", argIdx))
		args = append(args, timeframe)
		argIdx++
	}

	whereClause := strings.Join(conditions, " AND ")

	// 1. Sebaran kategori
	catQuery := fmt.Sprintf(`
		SELECT category, COUNT(*)::int AS report_count, COALESCE(SUM(support_count), 0)::int AS support_total
		FROM reports
		WHERE %s
		GROUP BY category
		ORDER BY report_count DESC, support_total DESC
	`, whereClause)

	rows, err := r.db.Query(ctx, catQuery, args...)
	if err != nil {
		return summary, err
	}
	defer rows.Close()

	for rows.Next() {
		var stat model.CategoryStat
		if err := rows.Scan(&stat.Category, &stat.ReportCount, &stat.SupportTotal); err != nil {
			return summary, err
		}
		if stat.ReportCount >= 3 || (stat.ReportCount+stat.SupportTotal) >= 30 {
			stat.IsPriority = true
			summary.PriorityCount++
		}
		summary.TotalReports += stat.ReportCount
		summary.TotalSupports += stat.SupportTotal
		summary.Categories = append(summary.Categories, stat)
	}
	if err := rows.Err(); err != nil {
		return summary, err
	}

	if len(summary.Categories) > 0 {
		summary.TopCategory = summary.Categories[0].Category
	}

	// 2. Sebaran lingkup kejadian
	scopeQuery := fmt.Sprintf(`
		SELECT scope, COUNT(*)::int AS report_count
		FROM reports
		WHERE %s
		GROUP BY scope
		ORDER BY report_count DESC
	`, whereClause)

	scopeRows, err := r.db.Query(ctx, scopeQuery, args...)
	if err != nil {
		return summary, err
	}
	defer scopeRows.Close()

	for scopeRows.Next() {
		var s model.ScopeStat
		if err := scopeRows.Scan(&s.Scope, &s.ReportCount); err != nil {
			return summary, err
		}
		summary.Scopes = append(summary.Scopes, s)
	}
	if err := scopeRows.Err(); err != nil {
		return summary, err
	}

	// 3. Tren mingguan (6 minggu terakhir)
	trendQuery := fmt.Sprintf(`
		SELECT TO_CHAR(DATE_TRUNC('week', created_at), 'DD Mon') AS week_label,
		       COUNT(*)::int AS report_count
		FROM reports
		WHERE %s AND created_at >= NOW() - INTERVAL '6 weeks'
		GROUP BY DATE_TRUNC('week', created_at)
		ORDER BY DATE_TRUNC('week', created_at) ASC
	`, whereClause)

	trendRows, err := r.db.Query(ctx, trendQuery, args...)
	if err != nil {
		return summary, err
	}
	defer trendRows.Close()

	for trendRows.Next() {
		var t model.WeeklyTrend
		if err := trendRows.Scan(&t.WeekLabel, &t.ReportCount); err != nil {
			return summary, err
		}
		summary.WeeklyTrends = append(summary.WeeklyTrends, t)
	}
	if err := trendRows.Err(); err != nil {
		return summary, err
	}

	return summary, nil
}

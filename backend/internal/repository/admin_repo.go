package repository

import (
	"context"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"

	"radar-integritas/backend/internal/model"
)

// AdminRepository menangani operasi database untuk autentikasi dan moderasi admin.
type AdminRepository struct {
	db *pgxpool.Pool
}

// NewAdminRepository membuat instance AdminRepository baru.
func NewAdminRepository(db *pgxpool.Pool) *AdminRepository {
	return &AdminRepository{db: db}
}

// FindByEmail mencari akun admin berdasarkan email.
func (r *AdminRepository) FindByEmail(ctx context.Context, email string) (model.Admin, error) {
	var admin model.Admin
	query := `
		SELECT id::text, email, password_hash, name, created_at
		FROM admins
		WHERE LOWER(email) = LOWER($1)
	`
	err := r.db.QueryRow(ctx, query, strings.TrimSpace(email)).Scan(
		&admin.ID, &admin.Email, &admin.PasswordHash, &admin.Name, &admin.CreatedAt,
	)
	return admin, err
}

// ListReports mengambil daftar laporan untuk moderasi admin berdasarkan filter status.
func (r *AdminRepository) ListReports(ctx context.Context, status string) ([]model.AdminReport, error) {
	args := []any{}
	query := `
		SELECT id::text, mode, reporter_name, reporter_contact,
		       category, scope, timeframe, urgency, description,
		       status, support_count, created_at
		FROM reports
	`
	if status != "" {
		query += ` WHERE status = $1 `
		args = append(args, status)
	}
	query += ` ORDER BY created_at DESC LIMIT 100`

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	reports := []model.AdminReport{}
	for rows.Next() {
		var item model.AdminReport
		if err := rows.Scan(
			&item.ID, &item.Mode, &item.ReporterName, &item.ReporterContact,
			&item.Category, &item.Scope, &item.Timeframe, &item.Urgency,
			&item.Description, &item.Status, &item.SupportCount, &item.CreatedAt,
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

// UpdateReportStatus memperbarui status moderasi laporan (approved / rejected / pending).
func (r *AdminRepository) UpdateReportStatus(ctx context.Context, reportID, status string) error {
	query := `
		UPDATE reports
		SET status = $1, updated_at = NOW()
		WHERE id::text = $2
	`
	tag, err := r.db.Exec(ctx, query, status, reportID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return pgxErrNoRows()
	}
	return nil
}

// CreateActionPlan menambahkan rencana aksi/edukasi baru.
func (r *AdminRepository) CreateActionPlan(ctx context.Context, req model.CreateActionPlanRequest) (model.ActionItem, error) {
	var item model.ActionItem
	query := `
		INSERT INTO action_items (category, title, summary, action_type, status)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id::text, category, title, summary, action_type, status, created_at, updated_at
	`
	err := r.db.QueryRow(
		ctx, query,
		req.Category,
		strings.TrimSpace(req.Title),
		strings.TrimSpace(req.Summary),
		req.ActionType,
		req.Status,
	).Scan(
		&item.ID, &item.Category, &item.Title, &item.Summary,
		&item.ActionType, &item.Status, &item.CreatedAt, &item.UpdatedAt,
	)
	return item, err
}

// UpdateActionPlanStatus memperbarui status rencana aksi/edukasi.
func (r *AdminRepository) UpdateActionPlanStatus(ctx context.Context, id, status string) error {
	query := `
		UPDATE action_items
		SET status = $1, updated_at = NOW()
		WHERE id::text = $2
	`
	tag, err := r.db.Exec(ctx, query, status, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return pgxErrNoRows()
	}
	return nil
}

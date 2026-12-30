package repository

import (
	"context"

	"github.com/jackc/pgx/v5/pgxpool"

	"radar-integritas/backend/internal/model"
)

// ActionRepository menangani operasi database untuk tabel action_items.
type ActionRepository struct {
	db *pgxpool.Pool
}

// NewActionRepository membuat instance ActionRepository baru.
func NewActionRepository(db *pgxpool.Pool) *ActionRepository {
	return &ActionRepository{db: db}
}

// List mengambil seluruh rencana aksi dan materi edukasi terurut dari yang terbaru.
func (r *ActionRepository) List(ctx context.Context) ([]model.ActionItem, error) {
	query := `
		SELECT id::text, category, title, summary, action_type, status, created_at, updated_at
		FROM action_items
		ORDER BY
			CASE status
				WHEN 'berjalan' THEN 1
				WHEN 'direncanakan' THEN 2
				ELSE 3
			END,
			updated_at DESC
	`

	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := []model.ActionItem{}
	for rows.Next() {
		var item model.ActionItem
		if err := rows.Scan(
			&item.ID, &item.Category, &item.Title, &item.Summary,
			&item.ActionType, &item.Status, &item.CreatedAt, &item.UpdatedAt,
		); err != nil {
			return nil, err
		}
		items = append(items, item)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return items, nil
}

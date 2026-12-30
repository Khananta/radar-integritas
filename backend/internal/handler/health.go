package handler

import (
	"context"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"
)

// HealthHandler menangani pengecekan status server dan koneksi database.
type HealthHandler struct {
	db *pgxpool.Pool
}

// NewHealthHandler membuat instance HealthHandler baru.
func NewHealthHandler(db *pgxpool.Pool) *HealthHandler {
	return &HealthHandler{db: db}
}

// Check mengembalikan status kesehatan server serta status koneksi PostgreSQL.
func (h *HealthHandler) Check(c *fiber.Ctx) error {
	dbStatus := "disconnected"

	if h.db != nil {
		ctx, cancel := context.WithTimeout(c.Context(), 2*time.Second)
		defer cancel()

		if err := h.db.Ping(ctx); err == nil {
			dbStatus = "connected"
		}
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"status":   "ok",
		"database": dbStatus,
	})
}

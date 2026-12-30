package handler

import (
	"context"
	"time"

	"github.com/gofiber/fiber/v2"

	"radar-integritas/backend/internal/repository"
)

// ActionHandler menangani endpoint rencana aksi dan edukasi publik.
type ActionHandler struct {
	repo *repository.ActionRepository
}

// NewActionHandler membuat instance ActionHandler baru.
func NewActionHandler(repo *repository.ActionRepository) *ActionHandler {
	return &ActionHandler{repo: repo}
}

// List mengembalikan daftar action_items untuk halaman Gerakan & Edukasi.
func (h *ActionHandler) List(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.Context(), 5*time.Second)
	defer cancel()

	items, err := h.repo.List(ctx)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal memuat daftar rencana aksi.",
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"data": items,
	})
}

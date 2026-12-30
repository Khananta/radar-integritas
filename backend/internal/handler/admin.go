package handler

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5"

	"radar-integritas/backend/internal/model"
	"radar-integritas/backend/internal/repository"
)

// AdminHandler menangani moderasi laporan dan pengelolaan rencana gerakan.
type AdminHandler struct {
	repo *repository.AdminRepository
}

// NewAdminHandler membuat instance AdminHandler baru.
func NewAdminHandler(repo *repository.AdminRepository) *AdminHandler {
	return &AdminHandler{repo: repo}
}

// ListReports mengambil antrean laporan untuk moderasi.
func (h *AdminHandler) ListReports(c *fiber.Ctx) error {
	status := c.Query("status")
	if status != "" && !model.ValidReportStatuses[status] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Filter status tidak valid.",
		})
	}

	ctx, cancel := context.WithTimeout(c.Context(), 5*time.Second)
	defer cancel()

	reports, err := h.repo.ListReports(ctx, status)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal memuat daftar laporan moderasi.",
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"data": reports,
	})
}

// UpdateReportStatus menyetujui atau menolak laporan dari antrean moderasi.
func (h *AdminHandler) UpdateReportStatus(c *fiber.Ctx) error {
	reportID := strings.TrimSpace(c.Params("id"))
	if reportID == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "ID laporan wajib diisi.",
		})
	}

	var req model.UpdateReportStatusRequest
	if err := c.BodyParser(&req); err != nil || !model.ValidReportStatuses[req.Status] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Status moderasi harus 'pending', 'approved', atau 'rejected'.",
		})
	}

	ctx, cancel := context.WithTimeout(c.Context(), 5*time.Second)
	defer cancel()

	err := h.repo.UpdateReportStatus(ctx, reportID, req.Status)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"error": "Laporan tidak ditemukan.",
			})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal memperbarui status laporan.",
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"message": "Status laporan berhasil diperbarui.",
		"data": fiber.Map{
			"id":     reportID,
			"status": req.Status,
		},
	})
}

// CreateActionPlan menambahkan rencana aksi/edukasi baru.
func (h *AdminHandler) CreateActionPlan(c *fiber.Ctx) error {
	var req model.CreateActionPlanRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Format payload tidak valid.",
		})
	}

	if !model.ValidCategories[req.Category] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Kategori tidak valid."})
	}
	if strings.TrimSpace(req.Title) == "" || strings.TrimSpace(req.Summary) == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Judul dan ringkasan wajib diisi."})
	}
	if req.ActionType == "" {
		req.ActionType = "gerakan"
	}
	if !model.ValidActionTypes[req.ActionType] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Tipe aksi harus 'gerakan' atau 'edukasi'."})
	}
	if req.Status == "" {
		req.Status = "direncanakan"
	}
	if !model.ValidActionStatuses[req.Status] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Status aksi tidak valid."})
	}

	ctx, cancel := context.WithTimeout(c.Context(), 5*time.Second)
	defer cancel()

	item, err := h.repo.CreateActionPlan(ctx, req)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal menyimpan rencana aksi.",
		})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"message": "Rencana aksi berhasil ditambahkan.",
		"data":    item,
	})
}

// UpdateActionPlanStatus memperbarui status rencana aksi/edukasi.
func (h *AdminHandler) UpdateActionPlanStatus(c *fiber.Ctx) error {
	id := strings.TrimSpace(c.Params("id"))
	if id == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID rencana aksi wajib diisi."})
	}

	var req model.UpdateActionPlanRequest
	if err := c.BodyParser(&req); err != nil || !model.ValidActionStatuses[req.Status] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Status harus 'direncanakan', 'berjalan', atau 'selesai'.",
		})
	}

	ctx, cancel := context.WithTimeout(c.Context(), 5*time.Second)
	defer cancel()

	err := h.repo.UpdateActionPlanStatus(ctx, id, req.Status)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Rencana aksi tidak ditemukan."})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal memperbarui status rencana aksi."})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"message": "Status rencana aksi diperbarui.",
		"data": fiber.Map{
			"id":     id,
			"status": req.Status,
		},
	})
}

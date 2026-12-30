package handler

import (
	"context"
	"errors"
	"strconv"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5"

	"radar-integritas/backend/internal/middleware"
	"radar-integritas/backend/internal/model"
	"radar-integritas/backend/internal/repository"
)

// ReportHandler menangani endpoint publik dan pelaporan isu.
type ReportHandler struct {
	repo     *repository.ReportRepository
	antiSpam *middleware.AntiSpamGuard
}

// NewReportHandler membuat instance ReportHandler baru.
func NewReportHandler(repo *repository.ReportRepository, antiSpam *middleware.AntiSpamGuard) *ReportHandler {
	return &ReportHandler{repo: repo, antiSpam: antiSpam}
}

// Create menerima laporan baru (mode anonim atau bernama), verifikasi anti-spam, dan memaksa status pending.
func (h *ReportHandler) Create(c *fiber.Ctx) error {
	var req model.CreateReportRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Format payload tidak valid.",
		})
	}

	// Lapis 1: Honeypot (bot otomatis mengisi kolom tersembunyi)
	if strings.TrimSpace(req.Honeypot) != "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Permintaan ditolak oleh sistem anti-spam.",
		})
	}

	// Lapis 2: Proof-of-Work SHA-256 Challenge
	if !h.antiSpam.VerifyProofOfWork(req.PowTimestamp, req.PowNonce) {
		return c.Status(fiber.StatusTooManyRequests).JSON(fiber.Map{
			"error": "Verifikasi keamanan anti-spam gagal. Silakan muat ulang halaman dan coba lagi.",
		})
	}

	if req.Mode == "" {
		req.Mode = "anonim"
	}
	if !model.ValidModes[req.Mode] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Mode pelaporan harus 'anonim' atau 'bernama'.",
		})
	}
	if !model.ValidCategories[req.Category] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Kategori isu tidak valid.",
		})
	}
	if !model.ValidScopes[req.Scope] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Lingkup kejadian tidak valid.",
		})
	}
	if !model.ValidTimeframes[req.Timeframe] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Periode waktu tidak valid.",
		})
	}
	if req.Urgency < 1 || req.Urgency > 5 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Tingkat urgensi harus antara 1 sampai 5.",
		})
	}

	descLen := len([]rune(strings.TrimSpace(req.Description)))
	if descLen < 15 || descLen > 1500 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Deskripsi kejadian harus antara 15 hingga 1500 karakter.",
		})
	}

	// Lapis 3: Cegah pengiriman konten duplikat identik dalam 15 menit
	if h.antiSpam.IsDuplicateContent(req.Description) {
		return c.Status(fiber.StatusTooManyRequests).JSON(fiber.Map{
			"error": "Laporan dengan isi yang sama baru saja dikirim. Hindari pengiriman berulang.",
		})
	}

	ctx, cancel := context.WithTimeout(c.Context(), 5*time.Second)
	defer cancel()

	id, trackingCode, err := h.repo.Create(ctx, req)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal menyimpan laporan. Silakan coba lagi.",
		})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"message": "Laporan berhasil dikirim dan menunggu peninjauan moderator.",
		"data": fiber.Map{
			"id":            id,
			"tracking_code": trackingCode,
			"status":        "pending",
		},
	})
}

// Track mengecek status laporan berdasarkan kode laporan (bebas PII).
func (h *ReportHandler) Track(c *fiber.Ctx) error {
	code := strings.TrimSpace(c.Params("code"))
	if len(code) < 6 || len(code) > 32 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Format kode laporan tidak valid.",
		})
	}

	ctx, cancel := context.WithTimeout(c.Context(), 5*time.Second)
	defer cancel()

	item, err := h.repo.FindByTrackingCode(ctx, code)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"error": "Kode laporan tidak ditemukan. Periksa kembali kode yang Anda simpan.",
			})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal memeriksa status laporan.",
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"data": item,
	})
}

// ListPublic mengembalikan daftar laporan berstatus approved tanpa identitas pelapor.
func (h *ReportHandler) ListPublic(c *fiber.Ctx) error {
	category := c.Query("category")
	scope := c.Query("scope")
	timeframe := c.Query("timeframe")
	limit, _ := strconv.Atoi(c.Query("limit", "50"))

	if category != "" && !model.ValidCategories[category] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Filter kategori tidak valid."})
	}
	if scope != "" && !model.ValidScopes[scope] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Filter lingkup tidak valid."})
	}
	if timeframe != "" && !model.ValidTimeframes[timeframe] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Filter periode tidak valid."})
	}

	ctx, cancel := context.WithTimeout(c.Context(), 5*time.Second)
	defer cancel()

	reports, err := h.repo.ListPublic(ctx, category, scope, timeframe, limit)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal memuat daftar laporan publik.",
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"data": reports,
	})
}

// Summary mengembalikan statistik agregat untuk dashboard publik.
func (h *ReportHandler) Summary(c *fiber.Ctx) error {
	scope := c.Query("scope")
	timeframe := c.Query("timeframe")

	if scope != "" && !model.ValidScopes[scope] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Filter lingkup tidak valid."})
	}
	if timeframe != "" && !model.ValidTimeframes[timeframe] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Filter periode tidak valid."})
	}

	ctx, cancel := context.WithTimeout(c.Context(), 5*time.Second)
	defer cancel()

	summary, err := h.repo.GetSummary(ctx, scope, timeframe)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal memuat ringkasan statistik.",
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"data": summary,
	})
}

// Validate menambahkan dukungan komunitas "+1 Saya Juga Melihat Ini".
func (h *ReportHandler) Validate(c *fiber.Ctx) error {
	var req model.ValidateReportRequest
	if err := c.BodyParser(&req); err != nil || strings.TrimSpace(req.ReportID) == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "ID laporan wajib diisi.",
		})
	}

	ctx, cancel := context.WithTimeout(c.Context(), 5*time.Second)
	defer cancel()

	newCount, err := h.repo.IncrementSupport(ctx, strings.TrimSpace(req.ReportID))
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"error": "Laporan tidak ditemukan atau belum disetujui.",
			})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal mencatat validasi komunitas.",
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"message": "Validasi komunitas tercatat.",
		"data": fiber.Map{
			"report_id":     req.ReportID,
			"support_count": newCount,
		},
	})
}

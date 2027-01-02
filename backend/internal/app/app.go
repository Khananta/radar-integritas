package app

import (
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"

	"radar-integritas/backend/internal/config"
	"radar-integritas/backend/internal/handler"
	"radar-integritas/backend/internal/middleware"
	"radar-integritas/backend/internal/repository"
)

// New membangun instance Fiber lengkap dengan seluruh middleware dan rute API.
func New(dbPool *pgxpool.Pool, cfg config.Config) *fiber.App {
	// Tidak memakai logger IP demi prinsip Privacy by Design.
	fiberApp := fiber.New(fiber.Config{
		DisableStartupMessage: false,
	})

	fiberApp.Use(middleware.NewCORS(cfg.AllowedOrigins))

	reportRepo := repository.NewReportRepository(dbPool)
	actionRepo := repository.NewActionRepository(dbPool)
	adminRepo := repository.NewAdminRepository(dbPool)
	antiSpam := middleware.NewAntiSpamGuard()

	healthHandler := handler.NewHealthHandler(dbPool)
	reportHandler := handler.NewReportHandler(reportRepo, antiSpam)
	actionHandler := handler.NewActionHandler(actionRepo)
	authHandler := handler.NewAuthHandler(adminRepo, cfg.JWTSecret)
	adminHandler := handler.NewAdminHandler(adminRepo)

	api := fiberApp.Group("/api")
	api.Get("/health", healthHandler.Check)

	v1 := api.Group("/v1")
	v1.Get("/radar/summary", reportHandler.Summary)
	v1.Get("/reports/public", reportHandler.ListPublic)
	v1.Get("/reports/track/:code", reportHandler.Track)
	v1.Get("/action-plans", actionHandler.List)

	reportLimiter := middleware.NewWriteLimiter(3, 15*time.Minute)
	generalWriteLimiter := middleware.NewWriteLimiter(15, time.Minute)

	v1.Post("/reports", reportLimiter, reportHandler.Create)
	v1.Post("/validations", generalWriteLimiter, reportHandler.Validate)
	v1.Post("/auth/login", generalWriteLimiter, authHandler.Login)

	adminGroup := v1.Group("/admin", middleware.RequireAdmin(cfg.JWTSecret))
	adminGroup.Get("/reports", adminHandler.ListReports)
	adminGroup.Patch("/reports/:id/status", adminHandler.UpdateReportStatus)
	adminGroup.Post("/action-plans", adminHandler.CreateActionPlan)
	adminGroup.Patch("/action-plans/:id", adminHandler.UpdateActionPlanStatus)

	return fiberApp
}

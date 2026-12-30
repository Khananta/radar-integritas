package main

import (
	"log"
	"time"

	"github.com/gofiber/fiber/v2"

	"radar-integritas/backend/internal/config"
	"radar-integritas/backend/internal/handler"
	"radar-integritas/backend/internal/middleware"
	"radar-integritas/backend/internal/repository"
)

func main() {
	cfg := config.Load()

	dbPool, err := config.ConnectDB(cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("Gagal terhubung ke PostgreSQL: %v", err)
	}
	defer dbPool.Close()
	log.Println("Terhubung ke PostgreSQL Supabase")

	// Tidak memakai logger IP demi prinsip Privacy by Design.
	app := fiber.New(fiber.Config{
		DisableStartupMessage: false,
	})

	app.Use(middleware.NewCORS(cfg.AllowedOrigins))

	reportRepo := repository.NewReportRepository(dbPool)
	actionRepo := repository.NewActionRepository(dbPool)
	adminRepo := repository.NewAdminRepository(dbPool)
	antiSpam := middleware.NewAntiSpamGuard()

	healthHandler := handler.NewHealthHandler(dbPool)
	reportHandler := handler.NewReportHandler(reportRepo, antiSpam)
	actionHandler := handler.NewActionHandler(actionRepo)
	authHandler := handler.NewAuthHandler(adminRepo, cfg.JWTSecret)
	adminHandler := handler.NewAdminHandler(adminRepo)

	api := app.Group("/api")
	api.Get("/health", healthHandler.Check)

	v1 := api.Group("/v1")
	v1.Get("/radar/summary", reportHandler.Summary)
	v1.Get("/reports/public", reportHandler.ListPublic)
	v1.Get("/reports/track/:code", reportHandler.Track)
	v1.Get("/action-plans", actionHandler.List)

	// Rate limit ketat untuk pengiriman laporan (maks 3 per 15 menit di RAM)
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

	log.Printf("RadarIntegritas backend berjalan di port %s", cfg.Port)
	if err := app.Listen(":" + cfg.Port); err != nil {
		log.Fatalf("gagal menjalankan server: %v", err)
	}
}

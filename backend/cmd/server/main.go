package main

import (
	"log"

	"radar-integritas/backend/internal/app"
	"radar-integritas/backend/internal/config"
)

func main() {
	cfg := config.Load()

	dbPool, err := config.ConnectDB(cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("Gagal terhubung ke PostgreSQL: %v", err)
	}
	defer dbPool.Close()
	log.Println("Terhubung ke PostgreSQL Supabase")

	fiberApp := app.New(dbPool, cfg)

	log.Printf("RadarIntegritas backend berjalan di port %s", cfg.Port)
	if err := fiberApp.Listen(":" + cfg.Port); err != nil {
		log.Fatalf("gagal menjalankan server: %v", err)
	}
}

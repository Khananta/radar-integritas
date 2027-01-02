package vercel

import (
	"log"
	"net/http"
	"sync"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/adaptor"

	"radar-integritas/backend/internal/app"
	"radar-integritas/backend/internal/config"
)

var (
	initOnce sync.Once
	fiberApp *fiber.App
)

func initFiber() {
	cfg := config.Load()
	dbPool, err := config.ConnectDB(cfg.DatabaseURL)
	if err != nil {
		log.Printf("Gagal terhubung ke PostgreSQL: %v", err)
	}
	fiberApp = app.New(dbPool, cfg)
}

// Handler adalah entry point HTTP standar untuk Vercel Go Serverless Function.
func Handler(w http.ResponseWriter, r *http.Request) {
	initOnce.Do(initFiber)
	adaptor.FiberApp(fiberApp)(w, r)
}

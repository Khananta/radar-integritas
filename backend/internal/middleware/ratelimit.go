package middleware

import (
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/limiter"
)

// NewWriteLimiter membatasi frekuensi pengiriman laporan/validasi di memori tanpa menyimpan IP ke database atau log.
func NewWriteLimiter(maxRequests int, window time.Duration) fiber.Handler {
	return limiter.New(limiter.Config{
		Max:        maxRequests,
		Expiration: window,
		LimitReached: func(c *fiber.Ctx) error {
			return c.Status(fiber.StatusTooManyRequests).JSON(fiber.Map{
				"error": "Terlalu banyak permintaan dalam waktu singkat. Silakan coba beberapa saat lagi.",
			})
		},
	})
}

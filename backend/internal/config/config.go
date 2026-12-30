package config

import (
	"os"

	"github.com/joho/godotenv"
)

// Config menyimpan konfigurasi aplikasi backend dari environment variables.
type Config struct {
	Port           string
	DatabaseURL    string
	JWTSecret      string
	AllowedOrigins string
}

// Load membaca file .env (jika ada) dan environment variables dengan nilai default aman.
func Load() Config {
	// Abaikan error jika file .env tidak ditemukan (misalnya saat deploy di production).
	_ = godotenv.Load()

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	allowedOrigins := os.Getenv("ALLOWED_ORIGINS")
	if allowedOrigins == "" {
		allowedOrigins = "http://localhost:5173"
	}

	return Config{
		Port:           port,
		DatabaseURL:    os.Getenv("DATABASE_URL"),
		JWTSecret:      os.Getenv("JWT_SECRET"),
		AllowedOrigins: allowedOrigins,
	}
}

package config

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

// ConnectDB membuat connection pool ke PostgreSQL dan memverifikasi koneksi dengan Ping.
func ConnectDB(databaseURL string) (*pgxpool.Pool, error) {
	if databaseURL == "" {
		return nil, errors.New("DATABASE_URL belum diatur")
	}
	if strings.Contains(databaseURL, "[YOUR-DATABASE-PASSWORD]") {
		return nil, errors.New("DATABASE_URL masih menggunakan placeholder [YOUR-DATABASE-PASSWORD]")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	pool, err := pgxpool.New(ctx, databaseURL)
	if err != nil {
		return nil, err
	}

	if err := pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, err
	}

	return pool, nil
}

package config

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// ConnectDB membuat connection pool ke PostgreSQL yang aman untuk server lokal maupun serverless.
func ConnectDB(databaseURL string) (*pgxpool.Pool, error) {
	if databaseURL == "" {
		return nil, errors.New("DATABASE_URL belum diatur")
	}
	if strings.Contains(databaseURL, "[YOUR-DATABASE-PASSWORD]") {
		return nil, errors.New("DATABASE_URL masih menggunakan placeholder [YOUR-DATABASE-PASSWORD]")
	}

	poolCfg, err := pgxpool.ParseConfig(databaseURL)
	if err != nil {
		return nil, err
	}

	// Batasi koneksi dan gunakan SimpleProtocol agar kompatibel dengan Session/Transaction Pooler Supabase.
	poolCfg.MaxConns = 4
	poolCfg.ConnConfig.DefaultQueryExecMode = pgx.QueryExecModeSimpleProtocol

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	pool, err := pgxpool.NewWithConfig(ctx, poolCfg)
	if err != nil {
		return nil, err
	}

	if err := pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, err
	}

	return pool, nil
}

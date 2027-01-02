package handler

import (
	"net/http"

	"radar-integritas/backend/pkg/vercel"
)

// Handler meneruskan request Vercel ke Fiber app di backend/pkg/vercel.
func Handler(w http.ResponseWriter, r *http.Request) {
	vercel.Handler(w, r)
}

package middleware

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"strings"
	"sync"
	"time"
)

// AntiSpamGuard menangani verifikasi Proof-of-Work dan pencegahan duplikat di memori (tanpa menyimpan IP).
type AntiSpamGuard struct {
	mu           sync.Mutex
	recentHashes map[string]time.Time
}

// NewAntiSpamGuard membuat instance AntiSpamGuard in-memory.
func NewAntiSpamGuard() *AntiSpamGuard {
	return &AntiSpamGuard{
		recentHashes: make(map[string]time.Time),
	}
}

// VerifyProofOfWork memverifikasi SHA-256(timestamp:nonce) diawali "000" dalam rentang waktu 5 menit.
func (g *AntiSpamGuard) VerifyProofOfWork(timestamp int64, nonce string) bool {
	if timestamp == 0 || strings.TrimSpace(nonce) == "" {
		return false
	}

	now := time.Now().Unix()
	diff := now - timestamp
	if diff < -120 || diff > 300 {
		return false
	}

	payload := fmt.Sprintf("%d:%s", timestamp, nonce)
	sum := sha256.Sum256([]byte(payload))
	hexHash := hex.EncodeToString(sum[:])

	return strings.HasPrefix(hexHash, "000")
}

// IsDuplicateContent mengecek apakah deskripsi identik baru saja dikirim dalam 15 menit terakhir.
func (g *AntiSpamGuard) IsDuplicateContent(description string) bool {
	normalized := strings.ToLower(strings.TrimSpace(description))
	sum := sha256.Sum256([]byte(normalized))
	key := hex.EncodeToString(sum[:])

	g.mu.Lock()
	defer g.mu.Unlock()

	now := time.Now()
	for k, exp := range g.recentHashes {
		if now.After(exp) {
			delete(g.recentHashes, k)
		}
	}

	if exp, exists := g.recentHashes[key]; exists && now.Before(exp) {
		return true
	}

	g.recentHashes[key] = now.Add(15 * time.Minute)
	return false
}

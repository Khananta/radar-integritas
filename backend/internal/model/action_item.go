package model

import "time"

// ActionItem merepresentasikan rencana aksi kolektif atau materi edukasi kampus.
type ActionItem struct {
	ID         string    `json:"id"`
	Category   string    `json:"category"`
	Title      string    `json:"title"`
	Summary    string    `json:"summary"`
	ActionType string    `json:"action_type"`
	Status     string    `json:"status"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

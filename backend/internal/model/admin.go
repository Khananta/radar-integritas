package model

import "time"

// Admin merepresentasikan akun moderator/admin di tabel admins.
type Admin struct {
	ID           string    `json:"id"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"`
	Name         string    `json:"name"`
	CreatedAt    time.Time `json:"created_at"`
}

// LoginRequest adalah payload login admin.
type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// AdminReport merepresentasikan laporan lengkap untuk panel moderasi admin.
type AdminReport struct {
	ID              string    `json:"id"`
	Mode            string    `json:"mode"`
	ReporterName    *string   `json:"reporter_name"`
	ReporterContact *string   `json:"reporter_contact"`
	Category        string    `json:"category"`
	Scope           string    `json:"scope"`
	Timeframe       string    `json:"timeframe"`
	Urgency         int       `json:"urgency"`
	Description     string    `json:"description"`
	Status          string    `json:"status"`
	SupportCount    int       `json:"support_count"`
	CreatedAt       time.Time `json:"created_at"`
}

// UpdateReportStatusRequest adalah payload perubahan status moderasi.
type UpdateReportStatusRequest struct {
	Status string `json:"status"`
}

// CreateActionPlanRequest adalah payload pembuatan rencana aksi baru oleh admin.
type CreateActionPlanRequest struct {
	Category   string `json:"category"`
	Title      string `json:"title"`
	Summary    string `json:"summary"`
	ActionType string `json:"action_type"`
	Status     string `json:"status"`
}

// UpdateActionPlanRequest adalah payload pembaruan status rencana aksi.
type UpdateActionPlanRequest struct {
	Status string `json:"status"`
}

var ValidReportStatuses = map[string]bool{
	"pending":  true,
	"approved": true,
	"rejected": true,
}

var ValidActionTypes = map[string]bool{
	"gerakan": true,
	"edukasi": true,
}

var ValidActionStatuses = map[string]bool{
	"direncanakan": true,
	"berjalan":     true,
	"selesai":      true,
}

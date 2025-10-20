package models

import (
	"time"

	"gorm.io/gorm"
)

// Ticket 票务模型
type Ticket struct {
	ID         uint           `json:"id" gorm:"primaryKey"`
	OrderID    uint           `json:"order_id" gorm:"not null"`
	Order      Order          `json:"order" gorm:"foreignKey:OrderID"`
	SeatID     uint           `json:"seat_id" gorm:"not null"`
	Seat       Seat           `json:"seat" gorm:"foreignKey:SeatID"`
	TicketCode string         `json:"ticket_code" gorm:"uniqueIndex;not null;size:50"`
	Status     string         `json:"status" gorm:"default:valid;size:20" validate:"oneof=valid used cancelled"`
	QRCode     string         `json:"qr_code" gorm:"size:500"`
	UsedAt     *time.Time     `json:"used_at"`
	CreatedAt  time.Time      `json:"created_at"`
	UpdatedAt  time.Time      `json:"updated_at"`
	DeletedAt  gorm.DeletedAt `json:"deleted_at" gorm:"index"`
}

// TicketCreateRequest 创建票务请求
type TicketCreateRequest struct {
	OrderID uint `json:"order_id" validate:"required"`
	SeatID  uint `json:"seat_id" validate:"required"`
}

// TicketUpdateRequest 更新票务请求
type TicketUpdateRequest struct {
	Status string     `json:"status" validate:"omitempty,oneof=valid used cancelled"`
	UsedAt *time.Time `json:"used_at"`
}

// TicketResponse 票务响应
type TicketResponse struct {
	ID         uint         `json:"id"`
	OrderID    uint         `json:"order_id"`
	Seat       SeatResponse `json:"seat"`
	TicketCode string       `json:"ticket_code"`
	Status     string       `json:"status"`
	QRCode     string       `json:"qr_code"`
	UsedAt     *time.Time   `json:"used_at"`
	CreatedAt  time.Time    `json:"created_at"`
	UpdatedAt  time.Time    `json:"updated_at"`
}

// ToResponse 转换为响应格式
func (t *Ticket) ToResponse() TicketResponse {
	return TicketResponse{
		ID:         t.ID,
		OrderID:    t.OrderID,
		Seat:       t.Seat.ToResponse(),
		TicketCode: t.TicketCode,
		Status:     t.Status,
		QRCode:     t.QRCode,
		UsedAt:     t.UsedAt,
		CreatedAt:  t.CreatedAt,
		UpdatedAt:  t.UpdatedAt,
	}
}

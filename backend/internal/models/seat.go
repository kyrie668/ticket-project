package models

import (
	"time"

	"gorm.io/gorm"
)

// Seat 座位模型
type Seat struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	ConcertID uint           `json:"concert_id" gorm:"not null"`
	Concert   Concert        `json:"concert" gorm:"foreignKey:ConcertID"`
	Section   string         `json:"section" gorm:"not null;size:50" validate:"required,max=50"`
	Row       string         `json:"row" gorm:"not null;size:10" validate:"required,max=10"`
	Number    string         `json:"number" gorm:"not null;size:10" validate:"required,max=10"`
	Price     float64        `json:"price" gorm:"not null;type:decimal(10,2)" validate:"required,min=0"`
	Status    string         `json:"status" gorm:"default:available;size:20" validate:"oneof=available occupied reserved"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
}

// SeatCreateRequest 创建座位请求
type SeatCreateRequest struct {
	ConcertID uint    `json:"concert_id" validate:"required"`
	Section   string  `json:"section" validate:"required,max=50"`
	Row       string  `json:"row" validate:"required,max=10"`
	Number    string  `json:"number" validate:"required,max=10"`
	Price     float64 `json:"price" validate:"required,min=0"`
}

// SeatUpdateRequest 更新座位请求
type SeatUpdateRequest struct {
	Section string  `json:"section" validate:"omitempty,max=50"`
	Row     string  `json:"row" validate:"omitempty,max=10"`
	Number  string  `json:"number" validate:"omitempty,max=10"`
	Price   float64 `json:"price" validate:"omitempty,min=0"`
	Status  string  `json:"status" validate:"omitempty,oneof=available occupied reserved"`
}

// SeatResponse 座位响应
type SeatResponse struct {
	ID        uint      `json:"id"`
	ConcertID uint      `json:"concert_id"`
	Section   string    `json:"section"`
	Row       string    `json:"row"`
	Number    string    `json:"number"`
	Price     float64   `json:"price"`
	Status    string    `json:"status"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// ToResponse 转换为响应格式
func (s *Seat) ToResponse() SeatResponse {
	return SeatResponse{
		ID:        s.ID,
		ConcertID: s.ConcertID,
		Section:   s.Section,
		Row:       s.Row,
		Number:    s.Number,
		Price:     s.Price,
		Status:    s.Status,
		CreatedAt: s.CreatedAt,
		UpdatedAt: s.UpdatedAt,
	}
}

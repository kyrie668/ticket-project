package models

import (
	"time"

	"gorm.io/gorm"
)

// Order 订单模型
type Order struct {
	ID            uint           `json:"id" gorm:"primaryKey"`
	OrderNumber   string         `json:"order_number" gorm:"uniqueIndex;not null;size:50"`
	UserID        uint           `json:"user_id" gorm:"not null"`
	User          User           `json:"user" gorm:"foreignKey:UserID"`
	ConcertID     uint           `json:"concert_id" gorm:"not null"`
	Concert       Concert        `json:"concert" gorm:"foreignKey:ConcertID"`
	TotalAmount   float64        `json:"total_amount" gorm:"not null;type:decimal(10,2)"`
	Status        string         `json:"status" gorm:"default:pending;size:20" validate:"oneof=pending paid cancelled refunded"`
	PaymentMethod string         `json:"payment_method" gorm:"size:50"`
	PaymentStatus string         `json:"payment_status" gorm:"default:pending;size:20" validate:"oneof=pending success failed"`
	CustomerName  string         `json:"customer_name" gorm:"not null;size:100"`
	CustomerEmail string         `json:"customer_email" gorm:"not null;size:100"`
	CustomerPhone string         `json:"customer_phone" gorm:"size:20"`
	Notes         string         `json:"notes" gorm:"type:text"`
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
	DeletedAt     gorm.DeletedAt `json:"deleted_at" gorm:"index"`
	Tickets       []Ticket       `json:"tickets" gorm:"foreignKey:OrderID"`
}

// OrderCreateRequest 创建订单请求
type OrderCreateRequest struct {
	ConcertID     uint   `json:"concert_id" validate:"required"`
	SeatIDs       []uint `json:"seat_ids" validate:"required,min=1"`
	CustomerName  string `json:"customer_name" validate:"required,max=100"`
	CustomerEmail string `json:"customer_email" validate:"required,email"`
	CustomerPhone string `json:"customer_phone"`
	PaymentMethod string `json:"payment_method" validate:"required"`
	Notes         string `json:"notes"`
}

// OrderUpdateRequest 更新订单请求
type OrderUpdateRequest struct {
	Status        string `json:"status" validate:"omitempty,oneof=pending paid cancelled refunded"`
	PaymentStatus string `json:"payment_status" validate:"omitempty,oneof=pending success failed"`
	CustomerName  string `json:"customer_name" validate:"omitempty,max=100"`
	CustomerEmail string `json:"customer_email" validate:"omitempty,email"`
	CustomerPhone string `json:"customer_phone"`
	Notes         string `json:"notes"`
}

// OrderResponse 订单响应
type OrderResponse struct {
	ID            uint             `json:"id"`
	OrderNumber   string           `json:"order_number"`
	User          UserResponse     `json:"user"`
	Concert       ConcertResponse  `json:"concert"`
	TotalAmount   float64          `json:"total_amount"`
	Status        string           `json:"status"`
	PaymentMethod string           `json:"payment_method"`
	PaymentStatus string           `json:"payment_status"`
	CustomerName  string           `json:"customer_name"`
	CustomerEmail string           `json:"customer_email"`
	CustomerPhone string           `json:"customer_phone"`
	Notes         string           `json:"notes"`
	CreatedAt     time.Time        `json:"created_at"`
	UpdatedAt     time.Time        `json:"updated_at"`
	Tickets       []TicketResponse `json:"tickets"`
}

// ToResponse 转换为响应格式
func (o *Order) ToResponse() OrderResponse {
	var tickets []TicketResponse
	for _, ticket := range o.Tickets {
		tickets = append(tickets, ticket.ToResponse())
	}

	return OrderResponse{
		ID:            o.ID,
		OrderNumber:   o.OrderNumber,
		User:          o.User.ToResponse(),
		Concert:       o.Concert.ToResponse(),
		TotalAmount:   o.TotalAmount,
		Status:        o.Status,
		PaymentMethod: o.PaymentMethod,
		PaymentStatus: o.PaymentStatus,
		CustomerName:  o.CustomerName,
		CustomerEmail: o.CustomerEmail,
		CustomerPhone: o.CustomerPhone,
		Notes:         o.Notes,
		CreatedAt:     o.CreatedAt,
		UpdatedAt:     o.UpdatedAt,
		Tickets:       tickets,
	}
}

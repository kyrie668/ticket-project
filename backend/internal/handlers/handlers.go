package handlers

import (
	"concert-ticket-system/internal/handlers/auth"
	"concert-ticket-system/internal/handlers/concert"
	"concert-ticket-system/internal/handlers/order"
	"concert-ticket-system/internal/handlers/ticket"
	"concert-ticket-system/internal/handlers/user"
	"concert-ticket-system/internal/handlers/venue"

	"gorm.io/gorm"
)

// Handlers 处理器集合
type Handlers struct {
	Auth    *auth.AuthHandler
	User    *user.UserHandler
	Concert *concert.ConcertHandler
	Venue   *venue.VenueHandler
	Order   *order.OrderHandler
	Ticket  *ticket.TicketHandler
}

// NewHandlers 创建处理器实例
func NewHandlers(db *gorm.DB) *Handlers {
	return &Handlers{
		Auth:    auth.NewAuthHandler(db),
		User:    user.NewUserHandler(db),
		Concert: concert.NewConcertHandler(db),
		Venue:   venue.NewVenueHandler(db),
		Order:   order.NewOrderHandler(db),
		Ticket:  ticket.NewTicketHandler(db),
	}
}

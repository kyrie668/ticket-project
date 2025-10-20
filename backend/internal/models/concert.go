package models

import (
	"time"

	"gorm.io/gorm"
)

// Concert 演唱会模型
type Concert struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	Title       string         `json:"title" gorm:"not null;size:200" validate:"required,max=200"`
	Artist      string         `json:"artist" gorm:"not null;size:100" validate:"required,max=100"`
	Description string         `json:"description" gorm:"type:text"`
	VenueID     uint           `json:"venue_id" gorm:"not null"`
	Venue       Venue          `json:"venue" gorm:"foreignKey:VenueID"`
	StartTime   time.Time      `json:"start_time" gorm:"not null"`
	EndTime     time.Time      `json:"end_time" gorm:"not null"`
	Price       float64        `json:"price" gorm:"not null;type:decimal(10,2)" validate:"required,min=0"`
	Status      string         `json:"status" gorm:"default:upcoming;size:20" validate:"oneof=upcoming ongoing ended cancelled"`
	ImageURL    string         `json:"image_url" gorm:"size:500"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"deleted_at" gorm:"index"`
	Seats       []Seat         `json:"seats" gorm:"foreignKey:ConcertID"`
}

// ConcertCreateRequest 创建演唱会请求
type ConcertCreateRequest struct {
	Title       string    `json:"title" validate:"required,max=200"`
	Artist      string    `json:"artist" validate:"required,max=100"`
	Description string    `json:"description"`
	VenueID     uint      `json:"venue_id" validate:"required"`
	StartTime   time.Time `json:"start_time" validate:"required" binding:"required" time_format:"2006-01-02 15:04:05"`
	EndTime     time.Time `json:"end_time" validate:"required" binding:"required" time_format:"2006-01-02 15:04:05"`
	Price       float64   `json:"price" validate:"required,min=0"`
	ImageURL    string    `json:"image_url"`
}

// ConcertUpdateRequest 更新演唱会请求
type ConcertUpdateRequest struct {
	Title       string     `json:"title" validate:"omitempty,max=200"`
	Artist      string     `json:"artist" validate:"omitempty,max=100"`
	Description string     `json:"description"`
	VenueID     uint       `json:"venue_id"`
	StartTime   *time.Time `json:"start_time" time_format:"2006-01-02 15:04:05"`
	EndTime     *time.Time `json:"end_time" time_format:"2006-01-02 15:04:05"`
	Price       *float64   `json:"price" validate:"omitempty,min=0"`
	Status      string     `json:"status" validate:"omitempty,oneof=upcoming ongoing ended cancelled"`
	ImageURL    string     `json:"image_url"`
}

// ConcertResponse 演唱会响应
type ConcertResponse struct {
	ID             uint          `json:"id"`
	Title          string        `json:"title"`
	Artist         string        `json:"artist"`
	Description    string        `json:"description"`
	Venue          VenueResponse `json:"venue"`
	StartTime      time.Time     `json:"start_time"`
	EndTime        time.Time     `json:"end_time"`
	Price          float64       `json:"price"`
	Status         string        `json:"status"`
	ImageURL       string        `json:"image_url"`
	CreatedAt      time.Time     `json:"created_at"`
	UpdatedAt      time.Time     `json:"updated_at"`
	TotalSeats     int           `json:"total_seats"`
	AvailableSeats int           `json:"available_seats"`
}

// ToResponse 转换为响应格式
func (c *Concert) ToResponse() ConcertResponse {
	availableSeats := 0
	totalSeats := len(c.Seats)

	for _, seat := range c.Seats {
		if seat.Status == "available" {
			availableSeats++
		}
	}

	return ConcertResponse{
		ID:             c.ID,
		Title:          c.Title,
		Artist:         c.Artist,
		Description:    c.Description,
		Venue:          c.Venue.ToResponse(),
		StartTime:      c.StartTime,
		EndTime:        c.EndTime,
		Price:          c.Price,
		Status:         c.Status,
		ImageURL:       c.ImageURL,
		CreatedAt:      c.CreatedAt,
		UpdatedAt:      c.UpdatedAt,
		TotalSeats:     totalSeats,
		AvailableSeats: availableSeats,
	}
}

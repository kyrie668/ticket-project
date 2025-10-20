package models

import (
	"time"

	"gorm.io/gorm"
)

// Venue 场馆模型
type Venue struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	Name        string         `json:"name" gorm:"not null;size:200" validate:"required,max=200"`
	Address     string         `json:"address" gorm:"not null;size:500" validate:"required,max=500"`
	City        string         `json:"city" gorm:"not null;size:100" validate:"required,max=100"`
	Capacity    int            `json:"capacity" gorm:"not null" validate:"required,min=1"`
	Description string         `json:"description" gorm:"type:text"`
	Phone       string         `json:"phone" gorm:"size:20"`
	Email       string         `json:"email" gorm:"size:100"`
	Status      string         `json:"status" gorm:"default:active;size:20" validate:"oneof=active inactive"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"deleted_at" gorm:"index"`
	Concerts    []Concert      `json:"concerts" gorm:"foreignKey:VenueID"`
}

// VenueCreateRequest 创建场馆请求
type VenueCreateRequest struct {
	Name        string `json:"name" validate:"required,max=200"`
	Address     string `json:"address" validate:"required,max=500"`
	City        string `json:"city" validate:"required,max=100"`
	Capacity    int    `json:"capacity" validate:"required,min=1"`
	Description string `json:"description"`
	Phone       string `json:"phone"`
	Email       string `json:"email"`
}

// VenueUpdateRequest 更新场馆请求
type VenueUpdateRequest struct {
	Name        string `json:"name" validate:"omitempty,max=200"`
	Address     string `json:"address" validate:"omitempty,max=500"`
	City        string `json:"city" validate:"omitempty,max=100"`
	Capacity    int    `json:"capacity" validate:"omitempty,min=1"`
	Description string `json:"description"`
	Phone       string `json:"phone"`
	Email       string `json:"email"`
	Status      string `json:"status" validate:"omitempty,oneof=active inactive"`
}

// VenueResponse 场馆响应
type VenueResponse struct {
	ID          uint      `json:"id"`
	Name        string    `json:"name"`
	Address     string    `json:"address"`
	City        string    `json:"city"`
	Capacity    int       `json:"capacity"`
	Description string    `json:"description"`
	Phone       string    `json:"phone"`
	Email       string    `json:"email"`
	Status      string    `json:"status"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

// ToResponse 转换为响应格式
func (v *Venue) ToResponse() VenueResponse {
	return VenueResponse{
		ID:          v.ID,
		Name:        v.Name,
		Address:     v.Address,
		City:        v.City,
		Capacity:    v.Capacity,
		Description: v.Description,
		Phone:       v.Phone,
		Email:       v.Email,
		Status:      v.Status,
		CreatedAt:   v.CreatedAt,
		UpdatedAt:   v.UpdatedAt,
	}
}

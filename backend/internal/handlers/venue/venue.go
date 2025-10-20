package venue

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"gorm.io/gorm"

	"concert-ticket-system/internal/models"
)

type VenueHandler struct {
	db        *gorm.DB
	validator *validator.Validate
}

func NewVenueHandler(db *gorm.DB) *VenueHandler {
	return &VenueHandler{
		db:        db,
		validator: validator.New(),
	}
}

// GetVenues 获取场馆列表
func (h *VenueHandler) GetVenues(c *gin.Context) {
	var venues []models.Venue
	var total int64

	// 分页参数
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))
	offset := (page - 1) * pageSize

	// 搜索参数
	search := c.Query("search")
	city := c.Query("city")
	status := c.Query("status")

	query := h.db.Model(&models.Venue{})

	if search != "" {
		query = query.Where("name LIKE ? OR address LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if city != "" {
		query = query.Where("city = ?", city)
	}

	if status != "" {
		query = query.Where("status = ?", status)
	}

	// 获取总数
	query.Count(&total)

	// 获取场馆列表
	if err := query.Offset(offset).Limit(pageSize).Order("created_at DESC").Find(&venues).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "获取场馆列表失败",
			"error":   err.Error(),
		})
		return
	}

	// 转换为响应格式
	var venueResponses []models.VenueResponse
	for _, venue := range venues {
		venueResponses = append(venueResponses, venue.ToResponse())
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "获取成功",
		"data": gin.H{
			"venues":    venueResponses,
			"total":     total,
			"page":      page,
			"page_size": pageSize,
		},
	})
}

// CreateVenue 创建场馆
func (h *VenueHandler) CreateVenue(c *gin.Context) {
	var req models.VenueCreateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "请求参数错误",
			"error":   err.Error(),
		})
		return
	}

	// 验证请求数据
	if err := h.validator.Struct(req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "数据验证失败",
			"error":   err.Error(),
		})
		return
	}

	// 创建场馆
	venue := models.Venue{
		Name:        req.Name,
		Address:     req.Address,
		City:        req.City,
		Capacity:    req.Capacity,
		Description: req.Description,
		Phone:       req.Phone,
		Email:       req.Email,
		Status:      "active",
	}

	if err := h.db.Create(&venue).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "创建场馆失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"code":    201,
		"message": "创建成功",
		"data":    venue.ToResponse(),
	})
}

// UpdateVenue 更新场馆
func (h *VenueHandler) UpdateVenue(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "无效的场馆ID",
		})
		return
	}

	var req models.VenueUpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "请求参数错误",
			"error":   err.Error(),
		})
		return
	}

	// 验证请求数据
	if err := h.validator.Struct(req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "数据验证失败",
			"error":   err.Error(),
		})
		return
	}

	// 查找场馆
	var venue models.Venue
	if err := h.db.First(&venue, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{
				"code":    404,
				"message": "场馆不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "获取场馆失败",
				"error":   err.Error(),
			})
		}
		return
	}

	// 更新场馆信息
	updates := make(map[string]interface{})
	if req.Name != "" {
		updates["name"] = req.Name
	}
	if req.Address != "" {
		updates["address"] = req.Address
	}
	if req.City != "" {
		updates["city"] = req.City
	}
	if req.Capacity != 0 {
		updates["capacity"] = req.Capacity
	}
	if req.Description != "" {
		updates["description"] = req.Description
	}
	if req.Phone != "" {
		updates["phone"] = req.Phone
	}
	if req.Email != "" {
		updates["email"] = req.Email
	}
	if req.Status != "" {
		updates["status"] = req.Status
	}

	if err := h.db.Model(&venue).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "更新场馆失败",
			"error":   err.Error(),
		})
		return
	}

	// 重新获取场馆信息
	h.db.First(&venue, id)

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "更新成功",
		"data":    venue.ToResponse(),
	})
}

// DeleteVenue 删除场馆
func (h *VenueHandler) DeleteVenue(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "无效的场馆ID",
		})
		return
	}

	// 查找场馆
	var venue models.Venue
	if err := h.db.First(&venue, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{
				"code":    404,
				"message": "场馆不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "获取场馆失败",
				"error":   err.Error(),
			})
		}
		return
	}

	// 软删除场馆
	if err := h.db.Delete(&venue).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "删除场馆失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "删除成功",
	})
}

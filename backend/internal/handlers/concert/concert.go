package concert

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"gorm.io/gorm"

	"concert-ticket-system/internal/models"
)

type ConcertHandler struct {
	db        *gorm.DB
	validator *validator.Validate
}

func NewConcertHandler(db *gorm.DB) *ConcertHandler {
	return &ConcertHandler{
		db:        db,
		validator: validator.New(),
	}
}

// GetConcerts 获取演唱会列表
func (h *ConcertHandler) GetConcerts(c *gin.Context) {
	var concerts []models.Concert
	var total int64

	// 分页参数
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))
	offset := (page - 1) * pageSize

	// 搜索参数
	search := c.Query("search")
	status := c.Query("status")
	artist := c.Query("artist")

	query := h.db.Preload("Venue").Preload("Seats").Model(&models.Concert{})

	if search != "" {
		query = query.Where("title LIKE ? OR description LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if status != "" {
		query = query.Where("status = ?", status)
	}

	if artist != "" {
		query = query.Where("artist LIKE ?", "%"+artist+"%")
	}

	// 获取总数
	query.Count(&total)

	// 获取演唱会列表
	if err := query.Offset(offset).Limit(pageSize).Order("created_at DESC").Find(&concerts).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "获取演唱会列表失败",
			"error":   err.Error(),
		})
		return
	}

	// 转换为响应格式
	var concertResponses []models.ConcertResponse
	for _, concert := range concerts {
		concertResponses = append(concertResponses, concert.ToResponse())
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "获取成功",
		"data": gin.H{
			"concerts":  concertResponses,
			"total":     total,
			"page":      page,
			"page_size": pageSize,
		},
	})
}

// GetConcert 获取单个演唱会
func (h *ConcertHandler) GetConcert(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "无效的演唱会ID",
		})
		return
	}

	var concert models.Concert
	if err := h.db.Preload("Venue").Preload("Seats").First(&concert, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{
				"code":    404,
				"message": "演唱会不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "获取演唱会失败",
				"error":   err.Error(),
			})
		}
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "获取成功",
		"data":    concert.ToResponse(),
	})
}

// CreateConcert 创建演唱会
func (h *ConcertHandler) CreateConcert(c *gin.Context) {
	var req models.ConcertCreateRequest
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

	// 检查场馆是否存在
	var venue models.Venue
	if err := h.db.First(&venue, req.VenueID).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusBadRequest, gin.H{
				"code":    400,
				"message": "场馆不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "检查场馆失败",
				"error":   err.Error(),
			})
		}
		return
	}

	// 创建演唱会
	concert := models.Concert{
		Title:       req.Title,
		Artist:      req.Artist,
		Description: req.Description,
		VenueID:     req.VenueID,
		StartTime:   req.StartTime,
		EndTime:     req.EndTime,
		Price:       req.Price,
		ImageURL:    req.ImageURL,
		Status:      "upcoming",
	}

	if err := h.db.Create(&concert).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "创建演唱会失败",
			"error":   err.Error(),
		})
		return
	}

	// 预加载关联数据
	h.db.Preload("Venue").First(&concert, concert.ID)

	c.JSON(http.StatusCreated, gin.H{
		"code":    201,
		"message": "创建成功",
		"data":    concert.ToResponse(),
	})
}

// UpdateConcert 更新演唱会
func (h *ConcertHandler) UpdateConcert(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "无效的演唱会ID",
		})
		return
	}

	var req models.ConcertUpdateRequest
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

	// 查找演唱会
	var concert models.Concert
	if err := h.db.First(&concert, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{
				"code":    404,
				"message": "演唱会不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "获取演唱会失败",
				"error":   err.Error(),
			})
		}
		return
	}

	// 更新演唱会信息
	updates := make(map[string]interface{})
	if req.Title != "" {
		updates["title"] = req.Title
	}
	if req.Artist != "" {
		updates["artist"] = req.Artist
	}
	if req.Description != "" {
		updates["description"] = req.Description
	}
	if req.VenueID != 0 {
		updates["venue_id"] = req.VenueID
	}
	if req.StartTime != nil {
		updates["start_time"] = *req.StartTime
	}
	if req.EndTime != nil {
		updates["end_time"] = *req.EndTime
	}
	if req.Price != nil {
		updates["price"] = *req.Price
	}
	if req.Status != "" {
		updates["status"] = req.Status
	}
	if req.ImageURL != "" {
		updates["image_url"] = req.ImageURL
	}

	if err := h.db.Model(&concert).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "更新演唱会失败",
			"error":   err.Error(),
		})
		return
	}

	// 重新获取演唱会信息
	h.db.Preload("Venue").Preload("Seats").First(&concert, id)

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "更新成功",
		"data":    concert.ToResponse(),
	})
}

// DeleteConcert 删除演唱会
func (h *ConcertHandler) DeleteConcert(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "无效的演唱会ID",
		})
		return
	}

	// 查找演唱会
	var concert models.Concert
	if err := h.db.First(&concert, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{
				"code":    404,
				"message": "演唱会不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "获取演唱会失败",
				"error":   err.Error(),
			})
		}
		return
	}

	// 软删除演唱会
	if err := h.db.Delete(&concert).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "删除演唱会失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "删除成功",
	})
}

// GetConcertSeats 获取演唱会座位
func (h *ConcertHandler) GetConcertSeats(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "无效的演唱会ID",
		})
		return
	}

	var seats []models.Seat
	if err := h.db.Where("concert_id = ?", id).Find(&seats).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "获取座位失败",
			"error":   err.Error(),
		})
		return
	}

	// 转换为响应格式
	var seatResponses []models.SeatResponse
	for _, seat := range seats {
		seatResponses = append(seatResponses, seat.ToResponse())
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "获取成功",
		"data":    seatResponses,
	})
}

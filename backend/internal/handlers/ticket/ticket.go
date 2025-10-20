package ticket

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"gorm.io/gorm"

	"concert-ticket-system/internal/models"
)

type TicketHandler struct {
	db        *gorm.DB
	validator *validator.Validate
}

func NewTicketHandler(db *gorm.DB) *TicketHandler {
	return &TicketHandler{
		db:        db,
		validator: validator.New(),
	}
}

// GetTickets 获取票务列表
func (h *TicketHandler) GetTickets(c *gin.Context) {
	var tickets []models.Ticket
	var total int64

	// 分页参数
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))
	offset := (page - 1) * pageSize

	// 搜索参数
	search := c.Query("search")
	status := c.Query("status")
	orderID := c.Query("order_id")

	query := h.db.Preload("Order").Preload("Seat").Model(&models.Ticket{})

	if search != "" {
		query = query.Where("ticket_code LIKE ?", "%"+search+"%")
	}

	if status != "" {
		query = query.Where("status = ?", status)
	}

	if orderID != "" {
		query = query.Where("order_id = ?", orderID)
	}

	// 获取总数
	query.Count(&total)

	// 获取票务列表
	if err := query.Offset(offset).Limit(pageSize).Order("created_at DESC").Find(&tickets).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "获取票务列表失败",
			"error":   err.Error(),
		})
		return
	}

	// 转换为响应格式
	var ticketResponses []models.TicketResponse
	for _, ticket := range tickets {
		ticketResponses = append(ticketResponses, ticket.ToResponse())
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "获取成功",
		"data": gin.H{
			"tickets":   ticketResponses,
			"total":     total,
			"page":      page,
			"page_size": pageSize,
		},
	})
}

// GetTicket 获取单个票务
func (h *TicketHandler) GetTicket(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "无效的票务ID",
		})
		return
	}

	var ticket models.Ticket
	if err := h.db.Preload("Order").Preload("Seat").First(&ticket, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{
				"code":    404,
				"message": "票务不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "获取票务失败",
				"error":   err.Error(),
			})
		}
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "获取成功",
		"data":    ticket.ToResponse(),
	})
}

// CreateTicket 创建票务
func (h *TicketHandler) CreateTicket(c *gin.Context) {
	var req models.TicketCreateRequest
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

	// 检查订单是否存在
	var order models.Order
	if err := h.db.First(&order, req.OrderID).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusBadRequest, gin.H{
				"code":    400,
				"message": "订单不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "检查订单失败",
				"error":   err.Error(),
			})
		}
		return
	}

	// 检查座位是否存在
	var seat models.Seat
	if err := h.db.First(&seat, req.SeatID).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusBadRequest, gin.H{
				"code":    400,
				"message": "座位不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "检查座位失败",
				"error":   err.Error(),
			})
		}
		return
	}

	// 创建票务
	ticket := models.Ticket{
		OrderID:    req.OrderID,
		SeatID:     req.SeatID,
		TicketCode: "TK" + strconv.FormatUint(uint64(req.OrderID), 10) + strconv.FormatUint(uint64(req.SeatID), 10),
		Status:     "valid",
	}

	if err := h.db.Create(&ticket).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "创建票务失败",
			"error":   err.Error(),
		})
		return
	}

	// 预加载关联数据
	h.db.Preload("Order").Preload("Seat").First(&ticket, ticket.ID)

	c.JSON(http.StatusCreated, gin.H{
		"code":    201,
		"message": "创建成功",
		"data":    ticket.ToResponse(),
	})
}

// UpdateTicket 更新票务
func (h *TicketHandler) UpdateTicket(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "无效的票务ID",
		})
		return
	}

	var req models.TicketUpdateRequest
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

	// 查找票务
	var ticket models.Ticket
	if err := h.db.First(&ticket, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{
				"code":    404,
				"message": "票务不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "获取票务失败",
				"error":   err.Error(),
			})
		}
		return
	}

	// 更新票务信息
	updates := make(map[string]interface{})
	if req.Status != "" {
		updates["status"] = req.Status
	}
	if req.UsedAt != nil {
		updates["used_at"] = *req.UsedAt
	}

	if err := h.db.Model(&ticket).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "更新票务失败",
			"error":   err.Error(),
		})
		return
	}

	// 重新获取票务信息
	h.db.Preload("Order").Preload("Seat").First(&ticket, id)

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "更新成功",
		"data":    ticket.ToResponse(),
	})
}

// DeleteTicket 删除票务
func (h *TicketHandler) DeleteTicket(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "无效的票务ID",
		})
		return
	}

	// 查找票务
	var ticket models.Ticket
	if err := h.db.First(&ticket, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{
				"code":    404,
				"message": "票务不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "获取票务失败",
				"error":   err.Error(),
			})
		}
		return
	}

	// 软删除票务
	if err := h.db.Delete(&ticket).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "删除票务失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "删除成功",
	})
}

package order

import (
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"gorm.io/gorm"

	"concert-ticket-system/internal/models"
)

type OrderHandler struct {
	db        *gorm.DB
	validator *validator.Validate
}

func NewOrderHandler(db *gorm.DB) *OrderHandler {
	return &OrderHandler{
		db:        db,
		validator: validator.New(),
	}
}

// GetOrders 获取订单列表
func (h *OrderHandler) GetOrders(c *gin.Context) {
	var orders []models.Order
	var total int64

	// 分页参数
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))
	offset := (page - 1) * pageSize

	// 搜索参数
	search := c.Query("search")
	status := c.Query("status")
	paymentStatus := c.Query("payment_status")

	query := h.db.Preload("User").Preload("Concert.Venue").Preload("Tickets.Seat").Model(&models.Order{})

	if search != "" {
		query = query.Where("order_number LIKE ? OR customer_name LIKE ? OR customer_email LIKE ?",
			"%"+search+"%", "%"+search+"%", "%"+search+"%")
	}

	if status != "" {
		query = query.Where("status = ?", status)
	}

	if paymentStatus != "" {
		query = query.Where("payment_status = ?", paymentStatus)
	}

	// 获取总数
	query.Count(&total)

	// 获取订单列表
	if err := query.Offset(offset).Limit(pageSize).Order("created_at DESC").Find(&orders).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "获取订单列表失败",
			"error":   err.Error(),
		})
		return
	}

	// 转换为响应格式
	var orderResponses []models.OrderResponse
	for _, order := range orders {
		orderResponses = append(orderResponses, order.ToResponse())
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "获取成功",
		"data": gin.H{
			"orders":    orderResponses,
			"total":     total,
			"page":      page,
			"page_size": pageSize,
		},
	})
}

// GetOrder 获取单个订单
func (h *OrderHandler) GetOrder(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "无效的订单ID",
		})
		return
	}

	var order models.Order
	if err := h.db.Preload("User").Preload("Concert.Venue").Preload("Tickets.Seat").First(&order, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{
				"code":    404,
				"message": "订单不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "获取订单失败",
				"error":   err.Error(),
			})
		}
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "获取成功",
		"data":    order.ToResponse(),
	})
}

// CreateOrder 创建订单
func (h *OrderHandler) CreateOrder(c *gin.Context) {
	var req models.OrderCreateRequest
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

	// 开始事务
	tx := h.db.Begin()
	defer func() {
		if r := recover(); r != nil {
			tx.Rollback()
		}
	}()

	// 检查演唱会是否存在
	var concert models.Concert
	if err := tx.Preload("Venue").First(&concert, req.ConcertID).Error; err != nil {
		tx.Rollback()
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusBadRequest, gin.H{
				"code":    400,
				"message": "演唱会不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "检查演唱会失败",
				"error":   err.Error(),
			})
		}
		return
	}

	// 检查座位是否可用
	var seats []models.Seat
	if err := tx.Where("id IN ? AND status = ?", req.SeatIDs, "available").Find(&seats).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "检查座位失败",
			"error":   err.Error(),
		})
		return
	}

	if len(seats) != len(req.SeatIDs) {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "部分座位不可用",
		})
		return
	}

	// 计算总金额
	var totalAmount float64
	for _, seat := range seats {
		totalAmount += seat.Price
	}

	// 生成订单号
	orderNumber := fmt.Sprintf("ORD%d%d", time.Now().Unix(), len(req.SeatIDs))

	// 获取当前用户
	user := c.MustGet("user").(*models.User)

	// 创建订单
	order := models.Order{
		OrderNumber:   orderNumber,
		UserID:        user.ID,
		ConcertID:     req.ConcertID,
		TotalAmount:   totalAmount,
		Status:        "pending",
		PaymentMethod: req.PaymentMethod,
		PaymentStatus: "pending",
		CustomerName:  req.CustomerName,
		CustomerEmail: req.CustomerEmail,
		CustomerPhone: req.CustomerPhone,
		Notes:         req.Notes,
	}

	if err := tx.Create(&order).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "创建订单失败",
			"error":   err.Error(),
		})
		return
	}

	// 创建票务并更新座位状态
	for _, seat := range seats {
		// 更新座位状态
		if err := tx.Model(&seat).Update("status", "occupied").Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "更新座位状态失败",
				"error":   err.Error(),
			})
			return
		}

		// 生成票务代码
		ticketCode := fmt.Sprintf("TK%d%d%d", order.ID, seat.ID, time.Now().Unix())

		// 创建票务
		ticket := models.Ticket{
			OrderID:    order.ID,
			SeatID:     seat.ID,
			TicketCode: ticketCode,
			Status:     "valid",
		}

		if err := tx.Create(&ticket).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "创建票务失败",
				"error":   err.Error(),
			})
			return
		}
	}

	// 提交事务
	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "提交订单失败",
			"error":   err.Error(),
		})
		return
	}

	// 重新获取订单信息
	h.db.Preload("User").Preload("Concert.Venue").Preload("Tickets.Seat").First(&order, order.ID)

	c.JSON(http.StatusCreated, gin.H{
		"code":    201,
		"message": "创建成功",
		"data":    order.ToResponse(),
	})
}

// UpdateOrder 更新订单
func (h *OrderHandler) UpdateOrder(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "无效的订单ID",
		})
		return
	}

	var req models.OrderUpdateRequest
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

	// 查找订单
	var order models.Order
	if err := h.db.First(&order, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{
				"code":    404,
				"message": "订单不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "获取订单失败",
				"error":   err.Error(),
			})
		}
		return
	}

	// 更新订单信息
	updates := make(map[string]interface{})
	if req.Status != "" {
		updates["status"] = req.Status
	}
	if req.PaymentStatus != "" {
		updates["payment_status"] = req.PaymentStatus
	}
	if req.CustomerName != "" {
		updates["customer_name"] = req.CustomerName
	}
	if req.CustomerEmail != "" {
		updates["customer_email"] = req.CustomerEmail
	}
	if req.CustomerPhone != "" {
		updates["customer_phone"] = req.CustomerPhone
	}
	if req.Notes != "" {
		updates["notes"] = req.Notes
	}

	if err := h.db.Model(&order).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "更新订单失败",
			"error":   err.Error(),
		})
		return
	}

	// 重新获取订单信息
	h.db.Preload("User").Preload("Concert.Venue").Preload("Tickets.Seat").First(&order, id)

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "更新成功",
		"data":    order.ToResponse(),
	})
}

// DeleteOrder 删除订单
func (h *OrderHandler) DeleteOrder(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"code":    400,
			"message": "无效的订单ID",
		})
		return
	}

	// 查找订单
	var order models.Order
	if err := h.db.First(&order, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{
				"code":    404,
				"message": "订单不存在",
			})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{
				"code":    500,
				"message": "获取订单失败",
				"error":   err.Error(),
			})
		}
		return
	}

	// 软删除订单
	if err := h.db.Delete(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"code":    500,
			"message": "删除订单失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"code":    200,
		"message": "删除成功",
	})
}

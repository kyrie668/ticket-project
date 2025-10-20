package main

import (
	"concert-ticket-system/internal/config"
	"concert-ticket-system/internal/database"
	"concert-ticket-system/internal/handlers"
	"concert-ticket-system/internal/middleware"
	"concert-ticket-system/internal/models"
	"log"

	"github.com/gin-gonic/gin"
)

func main() {
	// 加载配置
	cfg := config.Load()

	// 初始化数据库
	db := database.InitDB(cfg)

	// 自动迁移数据库表
	db.AutoMigrate(
		&models.User{},
		&models.Concert{},
		&models.Venue{},
		&models.Seat{},
		&models.Order{},
		&models.Ticket{},
	)

	// 初始化Gin引擎
	r := gin.Default()

	// 添加中间件
	r.Use(middleware.CORS())
	r.Use(middleware.Logger())
	// 将数据库连接注入到每个请求上下文，供认证中间件使用
	r.Use(func(c *gin.Context) {
		c.Set("db", db)
		c.Next()
	})

	// 初始化处理器
	handlers := handlers.NewHandlers(db)

	// 设置路由
	setupRoutes(r, handlers)

	// 启动服务器
	log.Printf("服务器启动在端口 %s", cfg.Server.Port)
	if err := r.Run(":" + cfg.Server.Port); err != nil {
		log.Fatal("启动服务器失败:", err)
	}
}

func setupRoutes(r *gin.Engine, handlers *handlers.Handlers) {
	// 公开路由
	public := r.Group("/api/v1")
	{
		public.POST("/auth/login", handlers.Auth.Login)
		public.GET("/concerts", handlers.Concert.GetConcerts)
		public.GET("/concerts/:id", handlers.Concert.GetConcert)
	}

	// 需要认证的路由
	protected := r.Group("/api/v1")
	protected.Use(middleware.AuthRequired())
	{
		// 用户管理
		users := protected.Group("/users")
		{
			users.GET("", handlers.User.GetUsers)
			users.POST("", handlers.User.CreateUser)
			users.GET("/:id", handlers.User.GetUser)
			users.PUT("/:id", handlers.User.UpdateUser)
			users.DELETE("/:id", handlers.User.DeleteUser)
		}

		// 演唱会管理
		concerts := protected.Group("/concerts")
		{
			concerts.POST("", handlers.Concert.CreateConcert)
			concerts.PUT("/:id", handlers.Concert.UpdateConcert)
			concerts.DELETE("/:id", handlers.Concert.DeleteConcert)
			concerts.GET("/:id/seats", handlers.Concert.GetConcertSeats)
		}

		// 场馆管理
		venues := protected.Group("/venues")
		{
			venues.GET("", handlers.Venue.GetVenues)
			venues.POST("", handlers.Venue.CreateVenue)
			venues.PUT("/:id", handlers.Venue.UpdateVenue)
			venues.DELETE("/:id", handlers.Venue.DeleteVenue)
		}

		// 订单管理
		orders := protected.Group("/orders")
		{
			orders.GET("", handlers.Order.GetOrders)
			orders.POST("", handlers.Order.CreateOrder)
			orders.GET("/:id", handlers.Order.GetOrder)
			orders.PUT("/:id", handlers.Order.UpdateOrder)
			orders.DELETE("/:id", handlers.Order.DeleteOrder)
		}

		// 票务管理
		tickets := protected.Group("/tickets")
		{
			tickets.GET("", handlers.Ticket.GetTickets)
			tickets.POST("", handlers.Ticket.CreateTicket)
			tickets.GET("/:id", handlers.Ticket.GetTicket)
			tickets.PUT("/:id", handlers.Ticket.UpdateTicket)
			tickets.DELETE("/:id", handlers.Ticket.DeleteTicket)
		}
	}
}

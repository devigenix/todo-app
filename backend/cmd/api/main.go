package main

import (
	"context"
	"log"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"github.com/dev/todo-app/internal/auth"
	"github.com/dev/todo-app/internal/config"
	"github.com/dev/todo-app/internal/db"
	"github.com/dev/todo-app/internal/todo"
)

func main() {
	cfg := config.Load()

	ctx := context.Background()
	pool, err := db.NewPool(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("failed to connect to database: %v", err)
	}
	defer pool.Close()

	authRepo := auth.NewRepository(pool)
	authHandler := auth.NewHandler(authRepo, cfg.JWTSecret)

	todoRepo := todo.NewRepository(pool)
	todoHandler := todo.NewHandler(todoRepo)

	router := gin.Default()
	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{
			"http://localhost:5173",
			"https://todo-app-eight-phi-23.vercel.app",
		},
		AllowMethods:     []string{"GET", "POST", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

	router.GET("/health", func(c *gin.Context) {
		if err := pool.Ping(ctx); err != nil {
			c.JSON(500, gin.H{"status": "db unreachable"})
			return
		}
		c.JSON(200, gin.H{"status": "ok"})
	})

	router.POST("/register", authHandler.Register)
	router.POST("/login", authHandler.Login)

	protected := router.Group("/todos")
	protected.Use(auth.Middleware(cfg.JWTSecret))
	{
		protected.POST("", todoHandler.Create)
		protected.GET("", todoHandler.List)
		protected.PATCH("/:id", todoHandler.Update)
		protected.DELETE("/:id", todoHandler.Delete)
	}

	port := cfg.Port
	if port == "" {
		port = "8080"
	}

	log.Printf("server starting on port %s", port)
	if err := router.Run(":" + port); err != nil {
		log.Fatalf("server failed: %v", err)
	}
}
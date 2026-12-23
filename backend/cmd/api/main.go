package main

import (
	"log"
	"os"

	"abeys-space/backend/internal/database"
	"abeys-space/backend/internal/handlers"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	_ = godotenv.Load()
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	pool, err := database.Connect(os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatalf("database connection failed: %v", err)
	}
	defer pool.Close()

	router := gin.Default()
	origin := os.Getenv("FRONTEND_ORIGIN")
	if origin == "" {
		origin = "http://localhost:3000"
	}
	router.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", origin)
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	router.GET("/health", func(c *gin.Context) {
		if err := pool.Ping(c.Request.Context()); err != nil {
			c.JSON(503, gin.H{"status": "unavailable", "database": "disconnected"})
			return
		}
		c.JSON(200, gin.H{"status": "ok", "database": "connected"})
	})
	router.GET("/api/v1/dashboard", handlers.Dashboard(pool))
	router.GET("/api/v1/notes", handlers.Notes(pool))
	router.POST("/api/v1/notes", handlers.CreateNote(pool))
	router.PATCH("/api/v1/notes/:id", handlers.UpdateNote(pool))
	router.DELETE("/api/v1/notes/:id", handlers.DeleteNote(pool))
	router.GET("/api/v1/journal", handlers.JournalEntries(pool))
	router.POST("/api/v1/journal", handlers.CreateJournalEntry(pool))
	router.PATCH("/api/v1/journal/:id", handlers.UpdateJournalEntry(pool))
	router.DELETE("/api/v1/journal/:id", handlers.DeleteJournalEntry(pool))
	log.Printf("Abey's Space API listening on :%s", port)
	if err := router.Run(":" + port); err != nil {
		log.Fatal(err)
	}
}

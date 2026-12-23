package handlers

import (
	"context"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Note struct {
	ID         int64      `json:"id"`
	Title      string     `json:"title"`
	Content    string     `json:"content"`
	Color      string     `json:"color"`
	IsPinned   bool       `json:"is_pinned"`
	ArchivedAt *time.Time `json:"archived_at"`
	CreatedAt  time.Time  `json:"created_at"`
	UpdatedAt  time.Time  `json:"updated_at"`
}

func Notes(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
		defer cancel()

		archived := c.Query("archived") == "true"

		query := `
			SELECT id, title, content, color, is_pinned,
			       archived_at, created_at, updated_at
			FROM notes
			WHERE archived_at IS NOT NULL
			ORDER BY updated_at DESC
		`

		if !archived {
			query = `
				SELECT id, title, content, color, is_pinned,
				       archived_at, created_at, updated_at
				FROM notes
				WHERE archived_at IS NULL
				ORDER BY is_pinned DESC, updated_at DESC
			`
		}

		rows, err := pool.Query(ctx, query)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "could not load notes"})
			return
		}
		defer rows.Close()

		notes := []Note{}

		for rows.Next() {
			var note Note
			if err := rows.Scan(
				&note.ID,
				&note.Title,
				&note.Content,
				&note.Color,
				&note.IsPinned,
				&note.ArchivedAt,
				&note.CreatedAt,
				&note.UpdatedAt,
			); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "could not read notes"})
				return
			}
			notes = append(notes, note)
		}

		if rows.Err() != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "could not read notes"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"data": notes})
	}
}

func CreateNote(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
		defer cancel()

		var input struct {
			Title   string `json:"title"`
			Content string `json:"content"`
			Color   string `json:"color"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
			return
		}

		input.Title = strings.TrimSpace(input.Title)
		if input.Title == "" || len([]rune(input.Title)) > 160 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "title is required and must not exceed 160 characters"})
			return
		}

		if input.Color == "" {
			input.Color = "pink"
		}

		if !validNoteColor(input.Color) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid note color"})
			return
		}

		var note Note
		err := pool.QueryRow(ctx, `
			INSERT INTO notes (title, content, color)
			VALUES ($1, $2, $3)
			RETURNING id, title, content, color, is_pinned,
			          archived_at, created_at, updated_at
		`, input.Title, input.Content, input.Color).Scan(
			&note.ID,
			&note.Title,
			&note.Content,
			&note.Color,
			&note.IsPinned,
			&note.ArchivedAt,
			&note.CreatedAt,
			&note.UpdatedAt,
		)

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "could not create note"})
			return
		}

		c.JSON(http.StatusCreated, gin.H{"data": note})
	}
}

func UpdateNote(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
		defer cancel()

		id, err := strconv.ParseInt(c.Param("id"), 10, 64)
		if err != nil || id <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid note id"})
			return
		}

		var input struct {
			Title    *string `json:"title"`
			Content  *string `json:"content"`
			Color    *string `json:"color"`
			IsPinned *bool   `json:"is_pinned"`
			Archived *bool   `json:"archived"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
			return
		}

		if input.Title != nil {
			*input.Title = strings.TrimSpace(*input.Title)
			if *input.Title == "" || len([]rune(*input.Title)) > 160 {
				c.JSON(http.StatusBadRequest, gin.H{"error": "title is required and must not exceed 160 characters"})
				return
			}
		}

		if input.Color != nil && !validNoteColor(*input.Color) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid note color"})
			return
		}

		var note Note
		err = pool.QueryRow(ctx, `
			UPDATE notes
			SET title = COALESCE($1, title),
			    content = COALESCE($2, content),
			    color = COALESCE($3, color),
			    is_pinned = COALESCE($4, is_pinned),
			    archived_at = CASE
			        WHEN $5::boolean IS NULL THEN archived_at
			        WHEN $5::boolean = TRUE THEN COALESCE(archived_at, NOW())
			        ELSE NULL
			    END,
			    updated_at = NOW()
			WHERE id = $6
			RETURNING id, title, content, color, is_pinned,
			          archived_at, created_at, updated_at
		`,
			input.Title,
			input.Content,
			input.Color,
			input.IsPinned,
			input.Archived,
			id,
		).Scan(
			&note.ID,
			&note.Title,
			&note.Content,
			&note.Color,
			&note.IsPinned,
			&note.ArchivedAt,
			&note.CreatedAt,
			&note.UpdatedAt,
		)

		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "note not found"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"data": note})
	}
}

func DeleteNote(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
		defer cancel()

		id, err := strconv.ParseInt(c.Param("id"), 10, 64)
		if err != nil || id <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid note id"})
			return
		}

		result, err := pool.Exec(ctx, "DELETE FROM notes WHERE id = $1", id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "could not delete note"})
			return
		}

		if result.RowsAffected() == 0 {
			c.JSON(http.StatusNotFound, gin.H{"error": "note not found"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "note deleted successfully"})
	}
}

func validNoteColor(color string) bool {
	switch color {
	case "pink", "blue", "purple", "yellow", "green":
		return true
	default:
		return false
	}
}

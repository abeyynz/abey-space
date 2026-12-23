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

type JournalEntry struct {
	ID        int64     `json:"id"`
	Title     string    `json:"title"`
	Content   string    `json:"content"`
	Mood      *string   `json:"mood"`
	EntryDate time.Time `json:"entry_date"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

func JournalEntries(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
		defer cancel()

		rows, err := pool.Query(ctx, `
			SELECT id, title, content, mood, entry_date, created_at, updated_at
			FROM journal_entries
			ORDER BY entry_date DESC, updated_at DESC
		`)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "could not load journal entries"})
			return
		}
		defer rows.Close()

		entries := []JournalEntry{}

		for rows.Next() {
			var entry JournalEntry
			if err := rows.Scan(
				&entry.ID,
				&entry.Title,
				&entry.Content,
				&entry.Mood,
				&entry.EntryDate,
				&entry.CreatedAt,
				&entry.UpdatedAt,
			); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "could not read journal entries"})
				return
			}
			entries = append(entries, entry)
		}

		if rows.Err() != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "could not read journal entries"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"data": entries})
	}
}

func CreateJournalEntry(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
		defer cancel()

		var input struct {
			Title     string  `json:"title"`
			Content   string  `json:"content"`
			Mood      *string `json:"mood"`
			EntryDate string  `json:"entry_date"`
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

		var entryDate time.Time
		var err error

		if input.EntryDate == "" {
			entryDate = time.Now()
		} else {
			entryDate, err = time.Parse("2006-01-02", input.EntryDate)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "invalid entry date; use YYYY-MM-DD"})
				return
			}
		}

		var entry JournalEntry
		err = pool.QueryRow(ctx, `
			INSERT INTO journal_entries (title, content, mood, entry_date)
			VALUES ($1, $2, $3, $4)
			RETURNING id, title, content, mood, entry_date, created_at, updated_at
		`, input.Title, input.Content, input.Mood, entryDate).Scan(
			&entry.ID,
			&entry.Title,
			&entry.Content,
			&entry.Mood,
			&entry.EntryDate,
			&entry.CreatedAt,
			&entry.UpdatedAt,
		)

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "could not create journal entry"})
			return
		}

		c.JSON(http.StatusCreated, gin.H{"data": entry})
	}
}

func UpdateJournalEntry(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
		defer cancel()

		id, err := strconv.ParseInt(c.Param("id"), 10, 64)
		if err != nil || id <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid journal entry id"})
			return
		}

		var input struct {
			Title     *string `json:"title"`
			Content   *string `json:"content"`
			Mood      *string `json:"mood"`
			EntryDate *string `json:"entry_date"`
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

		var entryDate *time.Time
		if input.EntryDate != nil {
			parsed, err := time.Parse("2006-01-02", *input.EntryDate)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "invalid entry date; use YYYY-MM-DD"})
				return
			}
			entryDate = &parsed
		}

		var entry JournalEntry
		err = pool.QueryRow(ctx, `
			UPDATE journal_entries
			SET title = COALESCE($1, title),
				content = COALESCE($2, content),
				mood = COALESCE($3, mood),
				entry_date = COALESCE($4, entry_date),
				updated_at = NOW()
			WHERE id = $5
			RETURNING id, title, content, mood, entry_date, created_at, updated_at
		`,
			input.Title,
			input.Content,
			input.Mood,
			entryDate,
			id,
		).Scan(
			&entry.ID,
			&entry.Title,
			&entry.Content,
			&entry.Mood,
			&entry.EntryDate,
			&entry.CreatedAt,
			&entry.UpdatedAt,
		)

		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "journal entry not found"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"data": entry})
	}
}

func DeleteJournalEntry(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
		defer cancel()

		id, err := strconv.ParseInt(c.Param("id"), 10, 64)
		if err != nil || id <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid journal entry id"})
			return
		}

		result, err := pool.Exec(ctx, "DELETE FROM journal_entries WHERE id = $1", id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "could not delete journal entry"})
			return
		}

		if result.RowsAffected() == 0 {
			c.JSON(http.StatusNotFound, gin.H{"error": "journal entry not found"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "journal entry deleted successfully"})
	}
}

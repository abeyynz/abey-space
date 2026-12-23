package handlers

import (
	"context"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

type dashboardSummary struct {
	JournalCount        int64   `json:"journal_count"`
	NotesCount          int64   `json:"notes_count"`
	BooksReading        int64   `json:"books_reading"`
	MoviesWatched       int64   `json:"movies_watched"`
	IncomeMonth         float64 `json:"income_month"`
	ExpenseMonth        float64 `json:"expense_month"`
	SubscriptionsActive int64   `json:"subscriptions_active"`
	FastingRemaining    int64   `json:"fasting_remaining"`
}
type dashboardJournal struct {
	ID        int64     `json:"id"`
	Title     string    `json:"title"`
	Content   string    `json:"content"`
	Mood      *string   `json:"mood"`
	EntryDate time.Time `json:"entry_date"`
}

type dashboardNote struct {
	ID       int64  `json:"id"`
	Title    string `json:"title"`
	Content  string `json:"content"`
	Color    string `json:"color"`
	IsPinned bool   `json:"is_pinned"`
}

func Dashboard(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
		defer cancel()

		var result dashboardSummary
		queries := []struct {
			sql    string
			target any
		}{
			{"SELECT COUNT(*) FROM journal_entries", &result.JournalCount},
			{"SELECT COUNT(*) FROM notes WHERE archived_at IS NULL", &result.NotesCount},
			{"SELECT COUNT(*) FROM books WHERE status = 'reading'", &result.BooksReading},
			{"SELECT COUNT(*) FROM movies WHERE status = 'watched'", &result.MoviesWatched},
			{"SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE transaction_type = 'income' AND date_trunc('month', transaction_date) = date_trunc('month', CURRENT_DATE)", &result.IncomeMonth},
			{"SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE transaction_type = 'expense' AND date_trunc('month', transaction_date) = date_trunc('month', CURRENT_DATE)", &result.ExpenseMonth},
			{"SELECT COUNT(*) FROM subscriptions WHERE status = 'active'", &result.SubscriptionsActive},
			{"SELECT GREATEST(COALESCE((SELECT initial_debt_days FROM fasting_summary WHERE id = 1), 0) - COALESCE((SELECT SUM(days_completed) FROM fasting_logs), 0), 0)", &result.FastingRemaining},
		}
		for _, query := range queries {
			if err := pool.QueryRow(ctx, query.sql).Scan(query.target); err != nil {
				c.JSON(500, gin.H{"error": "could not load dashboard summary"})
				return
			}
		}
		recentJournals := []dashboardJournal{}

		journalRows, err := pool.Query(ctx, `
			SELECT id, title, content, mood, entry_date
			FROM journal_entries
			ORDER BY entry_date DESC, updated_at DESC
			LIMIT 3
		`)
		if err != nil {
			c.JSON(500, gin.H{"error": "could not load recent journals"})
			return
		}

		for journalRows.Next() {
			var journal dashboardJournal

			if err := journalRows.Scan(
				&journal.ID,
				&journal.Title,
				&journal.Content,
				&journal.Mood,
				&journal.EntryDate,
			); err != nil {
				journalRows.Close()
				c.JSON(500, gin.H{"error": "could not read recent journals"})
				return
			}

			recentJournals = append(recentJournals, journal)
		}

		if err := journalRows.Err(); err != nil {
			journalRows.Close()
			c.JSON(500, gin.H{"error": "could not read recent journals"})
			return
		}
		journalRows.Close()
		pinnedNotes := []dashboardNote{}

		noteRows, err := pool.Query(ctx, `
			SELECT id, title, content, color, is_pinned
			FROM notes
			WHERE is_pinned = TRUE
			AND archived_at IS NULL
			ORDER BY updated_at DESC
			LIMIT 3
		`)
		if err != nil {
			c.JSON(500, gin.H{"error": "could not load pinned notes"})
			return
		}

		for noteRows.Next() {
			var note dashboardNote

			if err := noteRows.Scan(
				&note.ID,
				&note.Title,
				&note.Content,
				&note.Color,
				&note.IsPinned,
			); err != nil {
				noteRows.Close()
				c.JSON(500, gin.H{"error": "could not read pinned notes"})
				return
			}

			pinnedNotes = append(pinnedNotes, note)
		}

		if err := noteRows.Err(); err != nil {
			noteRows.Close()
			c.JSON(500, gin.H{"error": "could not read pinned notes"})
			return
		}
		noteRows.Close()
		c.JSON(200, gin.H{
			"message":         "Welcome to your little space.",
			"summary":         result,
			"date":            time.Now().Format("2006-01-02"),
			"recent_journals": recentJournals,
			"pinned_notes":    pinnedNotes,
		})
	}
}

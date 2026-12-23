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

func Dashboard(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
		defer cancel()

		var result dashboardSummary
		queries := []struct {
			sql    string
			target any
		}{
			{"SELECT COUNT(*) FROM journal_entries WHERE entry_date = CURRENT_DATE", &result.JournalCount},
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

		c.JSON(200, gin.H{
			"message": "Welcome to your little space.",
			"summary": result,
			"date":    time.Now().Format("2006-01-02"),
		})
	}
}

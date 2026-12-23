const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';
export type DashboardData = {
  message: string;
  date: string;
  summary: {
    journal_count: number;
    notes_count: number;
    books_reading: number;
    movies_watched: number;
    income_month: number;
    expense_month: number;
    subscriptions_active: number;
    fasting_remaining: number;
  };
};
export async function getDashboard(): Promise<DashboardData | null> {
  try {
    const response = await fetch(`${API_URL}/api/v1/dashboard`, { cache: 'no-store' });
    if (!response.ok) return null;
    return await response.json();
  } catch { return null; }
}

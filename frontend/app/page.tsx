import Link from 'next/link';
import {
    ArrowUpRight,
    BookHeart,
    BookOpen,
    Clapperboard,
    CreditCard,
    Flower2,
    Heart,
    NotebookPen,
    Pin,
    Sparkles,
} from 'lucide-react';
import { getDashboard } from '@/lib/api';

const fallback = {
    journal_count: 0,
    notes_count: 0,
    books_reading: 0,
    movies_watched: 0,
    income_month: 0,
    expense_month: 0,
    subscriptions_active: 0,
    fasting_remaining: 0,
};

function greeting() {
    const hour = new Date().getHours();
    return hour < 11
        ? 'Good morning'
        : hour < 17
            ? 'Good afternoon'
            : 'Good evening';
}

function money(value: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}

function prettyDate() {
    return new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date());
}

export default async function HomePage() {
    const data = await getDashboard();
    const s = data?.summary ?? fallback;
    const recentJournals = data?.recent_journals ?? [];
    const pinnedNotes = data?.pinned_notes ?? [];

    const stats = [
        {
            label: 'Journal entries',
            value: s.journal_count,
            sub: 'Your thoughts, saved',
            icon: BookHeart,
            accent: 'text-pink',
            bg: 'bg-pink/10',
        },
        {
            label: 'Notes saved',
            value: s.notes_count,
            sub: 'Little things to remember',
            icon: NotebookPen,
            accent: 'text-[#b8c5e8]',
            bg: 'bg-[#b8c5e8]/10',
        },
        {
            label: 'Currently reading',
            value: s.books_reading,
            sub: 'Stories in progress',
            icon: BookOpen,
            accent: 'text-[#d4b8e8]',
            bg: 'bg-[#d4b8e8]/10',
        },
        {
            label: 'Movies watched',
            value: s.movies_watched,
            sub: 'Stories you have explored',
            icon: Clapperboard,
            accent: 'text-[#a9cdbd]',
            bg: 'bg-[#a9cdbd]/10',
        },
    ];

    return (
        <div className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 lg:px-12 lg:py-10">

            {/* Header */}
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <p className="text-xs font-medium tracking-[.16em] text-muted">
                        {prettyDate().toUpperCase()} · YOUR PERSONAL SPACE
                    </p>

                    <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                        {greeting()}, Abey <span className="text-pink">♡</span>
                    </h1>

                    <p className="mt-2 text-sm text-muted">
                        A little space for everything that makes you, you.
                    </p>
                </div>

                <div className="hidden h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-navy text-pink sm:flex">
                    <Heart size={18} />
                </div>
            </header>

            {/* Hero */}
            <section className="relative mb-7 overflow-hidden rounded-[28px] border border-white/[0.07] bg-gradient-to-br from-[#30384d] via-[#252b3b] to-[#292331] p-6 shadow-soft sm:p-8">
                <div className="relative z-10 max-w-xl">
                    <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-[.18em] text-pink">
                        <Sparkles size={14} />
                        A little note for today
                    </div>

                    <h2 className="text-2xl font-medium leading-snug text-white sm:text-3xl">
                        Take your time.
                        <br />
                        You're growing in your own way.
                    </h2>

                    <p className="mt-4 text-sm leading-6 text-[#c1c4cf]">
                        Collect moments, not pressure. This is your space to pause,
                        reflect, and remember.
                    </p>

                    <div className="mt-6 flex items-center gap-2 text-xs text-[#e1cbd4]">
                        <Heart size={13} fill="currentColor" />
                        Be kind to yourself today
                    </div>
                </div>

                <div className="pointer-events-none absolute -right-8 -top-12 h-64 w-64 rounded-full border border-pink/10" />
                <div className="pointer-events-none absolute -right-1 top-4 h-44 w-44 rounded-full border border-pink/10" />
                <div className="pointer-events-none absolute right-12 top-16 h-20 w-20 rounded-full bg-pink/10 blur-2xl" />
            </section>

            {/* Statistics */}
            <section className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map(({ label, value, sub, icon: Icon, accent, bg }) => (
                    <div
                        key={label}
                        className="rounded-2xl border border-white/[0.06] bg-[#202431] p-5"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-muted">{label}</span>

                            <span className={`grid h-9 w-9 place-items-center rounded-xl ${bg} ${accent}`}>
                                <Icon size={17} />
                            </span>
                        </div>

                        <p className="mt-4 text-3xl font-semibold text-white">
                            {value}
                        </p>

                        <p className="mt-1 text-[11px] text-muted/70">{sub}</p>
                    </div>
                ))}
            </section>

            {/* Main Dashboard: 2 x 2 */}
            <section className="grid gap-5 lg:grid-cols-2">

                {/* Finance Snapshot */}
                <section className="rounded-2xl border border-white/[0.06] bg-[#202431] p-5 sm:p-6">
                    <div className="flex items-center gap-2">
                        <CreditCard size={17} className="text-pink" />
                        <h3 className="text-lg font-semibold text-white">
                            Finance snapshot
                        </h3>
                    </div>

                    <p className="mt-1 text-xs text-muted">
                        This month's overview
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-[#191d29] p-4">
                            <p className="text-[11px] text-muted">Income</p>
                            <p className="mt-2 text-base font-semibold text-[#a9cdbd]">
                                {money(s.income_month)}
                            </p>
                        </div>

                        <div className="rounded-xl bg-[#191d29] p-4">
                            <p className="text-[11px] text-muted">Expenses</p>
                            <p className="mt-2 text-base font-semibold text-pink">
                                {money(s.expense_month)}
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/finance"
                        className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs text-pink transition hover:text-white"
                    >
                        Open finance <ArrowUpRight size={14} />
                    </Link>
                </section>

                {/* Gwoman */}
                <section className="rounded-2xl border border-white/[0.06] bg-[#202431] p-5 sm:p-6">
                    <div className="flex items-center gap-2">
                        <Flower2 size={17} className="text-pink" />
                        <h3 className="text-lg font-semibold text-white">
                            A gentle check-in
                        </h3>
                    </div>

                    <p className="mt-3 text-xs leading-6 text-muted">
                        Your Gwoman space is private. Keep track of your cycle
                        and personal fasting notes whenever you're ready.
                    </p>

                    <Link
                        href="/gwoman"
                        className="mt-5 inline-flex items-center gap-2 border-t border-white/[0.06] pt-4 text-xs font-medium text-pink transition hover:text-white"
                    >
                        Open Gwoman <ArrowUpRight size={14} />
                    </Link>
                </section>

                {/* Recent Journals */}
                <div className="flex flex-col rounded-2xl border border-white/[0.06] bg-[#202431] p-5 sm:p-6">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <p className="text-xs tracking-wide text-muted">
                                LITTLE MOMENTS
                            </p>
                            <h3 className="mt-1 text-lg font-semibold text-white">
                                Recent Journals
                            </h3>
                        </div>

                        <Link
                            href="/journal"
                            className="flex items-center gap-1 text-xs text-pink transition hover:text-white"
                        >
                            View all <ArrowUpRight size={14} />
                        </Link>
                    </div>

                    {recentJournals.length === 0 ? (
                        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#191d29] px-4 py-6 text-center">
                            <div className="grid h-10 w-10 place-items-center rounded-full bg-pink/10 text-pink">
                                <BookHeart size={19} />
                            </div>

                            <p className="mt-3 text-sm font-medium text-white">
                                No journal entries yet
                            </p>

                            <p className="mt-1 text-xs text-muted">
                                Your little moments will appear here.
                            </p>

                            <Link
                                href="/journal"
                                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-pink/10 px-3 py-2 text-xs font-medium text-pink transition hover:bg-pink/20"
                            >
                                Write a journal <ArrowUpRight size={13} />
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {recentJournals.map((journal) => (
                                <div
                                    key={journal.id}
                                    className="rounded-xl border border-white/[0.05] bg-[#191d29] p-4 transition hover:border-pink/20"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h4 className="truncate text-sm font-medium text-white">
                                                {journal.title}
                                            </h4>

                                            <p className="mt-1 text-[11px] text-muted">
                                                {new Date(journal.entry_date).toLocaleDateString(
                                                    'en-GB',
                                                    {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric',
                                                    }
                                                )}
                                            </p>
                                        </div>

                                        {journal.mood && (
                                            <span className="shrink-0 rounded-full bg-pink/10 px-3 py-1 text-[11px] text-pink">
                                                {journal.mood}
                                            </span>
                                        )}
                                    </div>

                                    <p className="mt-3 line-clamp-2 text-xs leading-5 text-muted">
                                        {journal.content || 'A little moment saved.'}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Pinned Notes */}
                <div className="flex flex-col rounded-2xl border border-white/[0.06] bg-[#202431] p-5 sm:p-6">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <p className="text-xs tracking-wide text-muted">
                                KEEP CLOSE
                            </p>
                            <h3 className="mt-1 text-lg font-semibold text-white">
                                Pinned Notes
                            </h3>
                        </div>

                        <Link
                            href="/notes"
                            className="flex items-center gap-1 text-xs text-pink transition hover:text-white"
                        >
                            View all <ArrowUpRight size={14} />
                        </Link>
                    </div>

                    {pinnedNotes.length === 0 ? (
                        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#191d29] px-4 py-6 text-center">
                            <div className="grid h-10 w-10 place-items-center rounded-full bg-pink/10 text-pink">
                                <Pin size={19} />
                            </div>

                            <p className="mt-3 text-sm font-medium text-white">
                                No pinned notes yet
                            </p>

                            <p className="mt-1 text-xs text-muted">
                                Pin your important thoughts to keep them close.
                            </p>

                            <Link
                                href="/notes"
                                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-pink/10 px-3 py-2 text-xs font-medium text-pink transition hover:bg-pink/20"
                            >
                                Open notes <ArrowUpRight size={13} />
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {pinnedNotes.map((note) => (
                                <div
                                    key={note.id}
                                    className="rounded-xl border border-white/[0.05] bg-[#191d29] p-4 transition hover:border-pink/20"
                                >
                                    <div className="flex items-center gap-2">
                                        <Pin size={13} className="shrink-0 text-pink" />
                                        <h4 className="truncate text-sm font-medium text-white">
                                            {note.title}
                                        </h4>
                                    </div>

                                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">
                                        {note.content || 'A little thought saved.'}
                                    </p>

                                    <div className="mt-3 flex items-center gap-2">
                                        <span
                                            className={`h-2 w-2 rounded-full ${
                                                {
                                                    pink: 'bg-pink',
                                                    blue: 'bg-[#b8c5e8]',
                                                    purple: 'bg-[#d4b8e8]',
                                                    yellow: 'bg-[#e8d49b]',
                                                    green: 'bg-[#a9cdbd]',
                                                }[note.color] ?? 'bg-pink'
                                            }`}
                                        />

                                        <span className="text-[10px] capitalize text-muted">
                                            {note.color}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Footer */}
            <footer className="mt-10 flex items-center justify-center gap-2 text-[11px] text-muted/60">
                <span>Made with</span>
                <Heart size={11} className="text-pink" fill="currentColor" />
                <span>for Abey's little universe</span>
            </footer>
        </div>
    );
}

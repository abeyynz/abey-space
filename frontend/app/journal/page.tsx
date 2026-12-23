'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  BookHeart,
  CalendarDays,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
  Smile,
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

type JournalEntry = {
  id: number;
  title: string;
  content: string;
  mood: string | null;
  entry_date: string;
  created_at: string;
  updated_at: string;
};

const MOODS = [
  { value: 'happy', label: 'Happy', emoji: '😊' },
  { value: 'excited', label: 'Excited', emoji: '🤩' },
  { value: 'calm', label: 'Calm', emoji: '😌' },
  { value: 'grateful', label: 'Grateful', emoji: '🥰' },
  { value: 'sad', label: 'Sad', emoji: '😢' },
  { value: 'anxious', label: 'Anxious', emoji: '😟' },
  { value: 'tired', label: 'Tired', emoji: '😴' },
  { value: 'angry', label: 'Angry', emoji: '😤' },
];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function getMood(value: string | null) {
  return MOODS.find((mood) => mood.value === value);
}

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JournalEntry | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('happy');
  const [entryDate, setEntryDate] = useState(
    new Date().toLocaleDateString('en-CA'),
  );

  async function loadEntries() {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/api/v1/journal`, {
        cache: 'no-store',
      });

      if (!response.ok) throw new Error('Could not load journal entries.');

      const result: { data: JournalEntry[] } = await response.json();
      setEntries(result.data);
    } catch {
      setError('Unable to load your journal. Please check that the backend is running.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEntries();
  }, []);

  const filteredEntries = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return entries.filter((entry) =>
      `${entry.title} ${entry.content}`.toLowerCase().includes(keyword),
    );
  }, [entries, search]);

  function openCreateModal() {
    setEditingEntry(null);
    setTitle('');
    setContent('');
    setMood('happy');
    setEntryDate(new Date().toLocaleDateString('en-CA'));
    setModalOpen(true);
  }

  function openEditModal(entry: JournalEntry) {
    setEditingEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setMood(entry.mood ?? '');
    setEntryDate(entry.entry_date.slice(0, 10));
    setModalOpen(true);
  }

  async function saveEntry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) return;

    setSaving(true);
    setError('');

    try {
      const response = await fetch(
        editingEntry
          ? `${API_URL}/api/v1/journal/${editingEntry.id}`
          : `${API_URL}/api/v1/journal`,
        {
          method: editingEntry ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: title.trim(),
            content,
            mood: mood || null,
            entry_date: entryDate,
          }),
        },
      );

      if (!response.ok) throw new Error('Could not save journal.');

      setModalOpen(false);
      await loadEntries();
    } catch {
      setError('Your journal could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    setDeleting(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/api/v1/journal/${deleteTarget.id}`,
        { method: 'DELETE' },
      );

      if (!response.ok) throw new Error('Delete failed.');

      setDeleteTarget(null);
      await loadEntries();
    } catch {
      setError('The journal could not be deleted. Please try again.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-pink/10 text-pink">
            <BookHeart size={22} />
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-[.18em] text-pink">
              WORDS & MOMENTS
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              My Journaling
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              A little space to write about your day, collect memories and make
              sense of your thoughts.
            </p>
          </div>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-pink px-4 py-3 text-sm font-semibold text-[#171923] transition hover:bg-[#f1cbd7]"
        >
          <Plus size={17} />
          New journal
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.06] bg-[#202431] p-5">
          <p className="text-xs text-muted">Total journal entries</p>
          <p className="mt-2 text-2xl font-semibold">{entries.length}</p>
          <p className="mt-1 text-xs text-muted">Every little moment matters</p>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-[#202431] p-5">
          <p className="text-xs text-muted">Latest entry</p>
          <p className="mt-2 text-lg font-semibold">
            {entries.length > 0
              ? formatDate(entries[0].entry_date)
              : 'No entries yet'}
          </p>
          <p className="mt-1 text-xs text-muted">Your most recent story</p>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Your journal entries</h2>
          <p className="mt-1 text-xs text-muted">
            All your thoughts, one page at a time.
          </p>
        </div>

        <div className="relative sm:w-72">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your journals..."
            className="w-full rounded-xl border border-white/[0.08] bg-[#202431] py-2.5 pl-9 pr-4 text-sm outline-none transition placeholder:text-muted focus:border-pink/50"
          />
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-muted">
          <LoaderCircle size={18} className="animate-spin" />
          Loading your journal...
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#202431]/50 px-5 py-16 text-center">
          <BookHeart size={32} className="mx-auto text-pink/70" />

          <h2 className="mt-4 text-lg font-semibold">
            {search ? 'No journals found' : 'Your story starts here'}
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
            {search
              ? 'Try another keyword to find your journal.'
              : 'Take a moment to write about your day, your feelings or anything on your mind.'}
          </p>

          {!search && (
            <button
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pink px-4 py-2.5 text-sm font-semibold text-[#171923]"
            >
              <Plus size={16} />
              Write your first journal
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredEntries.map((entry) => {
            const entryMood = getMood(entry.mood);

            return (
              <article
                key={entry.id}
                className="flex min-h-64 flex-col rounded-2xl border border-white/[0.06] bg-[#202431] p-5 transition hover:-translate-y-0.5 hover:border-pink/20"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-[10px] font-semibold tracking-[.16em] text-pink">
                    DAILY JOURNAL
                  </span>

                  {entryMood && (
                    <span className="rounded-full bg-white/[0.05] px-3 py-1.5 text-xs text-muted">
                      {entryMood.emoji} {entryMood.label}
                    </span>
                  )}
                </div>

                <div className="mb-3 flex items-center gap-2 text-xs text-muted">
                  <CalendarDays size={14} />
                  {formatDate(entry.entry_date)}
                </div>

                <h3 className="break-words text-lg font-semibold">
                  {entry.title}
                </h3>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-muted">
                  {entry.content || 'No additional details.'}
                </p>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                  <span className="text-[10px] text-muted">
                    Updated {formatDate(entry.updated_at)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(entry)}
                      title="Edit journal"
                      className="rounded-lg p-2 text-muted transition hover:bg-white/10 hover:text-pink"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      onClick={() => setDeleteTarget(entry)}
                      title="Delete journal"
                      className="rounded-lg p-2 text-muted transition hover:bg-red-400/10 hover:text-red-300"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#202431] p-5 shadow-2xl sm:p-7">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold tracking-[.18em] text-pink">
                  WORDS & MOMENTS
                </p>
                <h2 className="mt-1 text-xl font-semibold">
                  {editingEntry ? 'Edit journal' : 'Write a journal'}
                </h2>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-muted transition hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveEntry} className="space-y-5">
              <div>
                <label
                  htmlFor="journal-title"
                  className="mb-2 block text-xs font-medium text-muted"
                >
                  Journal title
                </label>

                <input
                  id="journal-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={160}
                  required
                  placeholder="Give today's story a title..."
                  className="w-full rounded-xl border border-white/10 bg-[#171923] px-4 py-3 text-sm outline-none placeholder:text-muted focus:border-pink/50"
                />

                <p className="mt-1 text-right text-[10px] text-muted">
                  {title.length}/160
                </p>
              </div>

              <div>
                <label
                  htmlFor="journal-date"
                  className="mb-2 block text-xs font-medium text-muted"
                >
                  Journal date
                </label>

                <input
                  id="journal-date"
                  type="date"
                  value={entryDate}
                  onChange={(event) => setEntryDate(event.target.value)}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#171923] px-4 py-3 text-sm text-white outline-none focus:border-pink/50"
                />
              </div>

              <div>
                <label
                  htmlFor="journal-content"
                  className="mb-2 block text-xs font-medium text-muted"
                >
                  Your thoughts
                </label>

                <textarea
                  id="journal-content"
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  rows={7}
                  placeholder="Dear diary, today..."
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#171923] px-4 py-3 text-sm leading-6 outline-none placeholder:text-muted focus:border-pink/50"
                />
              </div>

              <div>
                <p className="mb-3 text-xs font-medium text-muted">
                  How are you feeling today?
                </p>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {MOODS.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setMood(item.value)}
                      className={`rounded-xl border px-3 py-3 text-xs transition ${
                        mood === item.value
                          ? 'border-pink/50 bg-pink/10 text-pink'
                          : 'border-white/[0.07] bg-[#171923] text-muted hover:border-white/20'
                      }`}
                    >
                      <span className="mb-1 block text-lg">{item.emoji}</span>
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-white/[0.07] pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-sm text-muted transition hover:bg-white/[0.05]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || !title.trim() || !entryDate}
                  className="inline-flex items-center gap-2 rounded-xl bg-pink px-5 py-2.5 text-sm font-semibold text-[#171923] transition hover:bg-[#f1cbd7] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && <LoaderCircle size={15} className="animate-spin" />}
                  {editingEntry ? 'Save changes' : 'Save journal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-journal-title"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#202431] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-400/10 text-red-300">
              <Trash2 size={25} />
            </div>

            <div className="mt-5 text-center">
              <h2 id="delete-journal-title" className="text-xl font-semibold">
                Delete this journal?
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted">
                Are you sure you want to permanently delete
                <span className="font-semibold text-white">
                  {' '}"{deleteTarget.title}"
                </span>
                ? This action cannot be undone.
              </p>
            </div>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-muted transition hover:bg-white/[0.05] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-red-400 px-4 py-3 text-sm font-semibold text-[#171923] transition hover:bg-red-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <LoaderCircle size={15} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={15} />
                    Delete permanently
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  LoaderCircle,
  NotebookPen,
  Pin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

type Note = {
  id: number;
  title: string;
  content: string;
  color: string;
  is_pinned: boolean;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
};

type NoteColor = 'pink' | 'blue' | 'purple' | 'yellow' | 'green';

const COLORS: { name: NoteColor; label: string; className: string }[] = [
  { name: 'pink', label: 'Pink', className: 'bg-[#e9b9c8]' },
  { name: 'blue', label: 'Blue', className: 'bg-[#8eb9df]' },
  { name: 'purple', label: 'Purple', className: 'bg-[#b6a0df]' },
  { name: 'yellow', label: 'Yellow', className: 'bg-[#e6cf8e]' },
  { name: 'green', label: 'Green', className: 'bg-[#9bc6a9]' },
];

const COLOR_STYLES: Record<NoteColor, string> = {
  pink: 'border-[#e9b9c8]/20 bg-[#e9b9c8]/[0.07]',
  blue: 'border-[#8eb9df]/20 bg-[#8eb9df]/[0.07]',
  purple: 'border-[#b6a0df]/20 bg-[#b6a0df]/[0.07]',
  yellow: 'border-[#e6cf8e]/20 bg-[#e6cf8e]/[0.07]',
  green: 'border-[#9bc6a9]/20 bg-[#9bc6a9]/[0.07]',
};

function getColor(color: string): NoteColor {
  return COLORS.some((item) => item.name === color)
    ? (color as NoteColor)
    : 'pink';
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState<NoteColor>('pink');

  async function loadNotes(tab = activeTab) {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/api/v1/notes${tab === 'archived' ? '?archived=true' : ''}`,
        { cache: 'no-store' },
      );

      if (!response.ok) throw new Error('Could not load notes.');

      const result: { data: Note[] } = await response.json();
      setNotes(result.data);
    } catch {
      setError('Unable to connect to your notes. Please check that the backend is running.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadNotes(activeTab);
    // Load notes whenever the selected tab changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const filteredNotes = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return notes.filter((note) =>
      `${note.title} ${note.content}`.toLowerCase().includes(keyword),
    );
  }, [notes, search]);

  function openCreateModal() {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setColor('pink');
    setModalOpen(true);
  }

  function openEditModal(note: Note) {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
    setColor(getColor(note.color));
    setModalOpen(true);
  }

  async function saveNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) return;

    setSaving(true);
    setError('');

    try {
      const response = await fetch(
        editingNote
          ? `${API_URL}/api/v1/notes/${editingNote.id}`
          : `${API_URL}/api/v1/notes`,
        {
          method: editingNote ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: title.trim(),
            content,
            color,
          }),
        },
      );

      if (!response.ok) throw new Error('Could not save note.');

      setModalOpen(false);
      await loadNotes();
    } catch {
      setError('Your note could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function updateNote(
    id: number,
    data: Partial<Note> & { archived?: boolean },
  ) {
    try {
      const response = await fetch(`${API_URL}/api/v1/notes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Update failed.');

      await loadNotes();
    } catch {
      setError('The note could not be updated. Please try again.');
    }
  }

  function deleteNote(note: Note) {
    setDeleteTarget(note);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    setDeleting(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/api/v1/notes/${deleteTarget.id}`,
        { method: 'DELETE' },
      );

      if (!response.ok) {
        throw new Error('Delete failed.');
      }

      setDeleteTarget(null);
      await loadNotes();
    } catch {
      setError('The note could not be deleted. Please try again.');
    } finally {
      setDeleting(false);
    }
  }

  const pinnedCount = notes.filter((note) => note.is_pinned).length;

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-pink/10 text-pink">
            <NotebookPen size={22} />
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-[.18em] text-pink">
              QUICK THOUGHTS
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">My Notes</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              Save ideas, reminders, lists and little thoughts before they disappear.
            </p>
          </div>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-pink px-4 py-3 text-sm font-semibold text-[#171923] transition hover:bg-[#f1cbd7]"
        >
          <Plus size={17} />
          New note
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.06] bg-[#202431] p-5">
          <p className="text-xs text-muted">Total notes</p>
          <p className="mt-2 text-2xl font-semibold">{activeTab === 'active' ? notes.length : '—'}</p>
          <p className="mt-1 text-xs text-muted">Your saved thoughts</p>
        </div>
        <div className="rounded-2xl border border-white/[0.06] bg-[#202431] p-5">
          <p className="text-xs text-muted">Pinned notes</p>
          <p className="mt-2 text-2xl font-semibold">{activeTab === 'active' ? pinnedCount : '—'}</p>
          <p className="mt-1 text-xs text-muted">Thoughts kept close</p>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('active')}
            className={`rounded-xl px-4 py-2.5 text-sm transition ${activeTab === 'active'
              ? 'bg-pink/10 font-semibold text-pink'
              : 'text-muted hover:bg-white/[0.04]'
              }`}
          >
            All notes
          </button>
          <button
            onClick={() => setActiveTab('archived')}
            className={`rounded-xl px-4 py-2.5 text-sm transition ${activeTab === 'archived'
              ? 'bg-pink/10 font-semibold text-pink'
              : 'text-muted hover:bg-white/[0.04]'
              }`}
          >
            Archived
          </button>
        </div>

        <div className="relative sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your notes..."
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
          Loading your notes...
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#202431]/50 px-5 py-16 text-center">
          <NotebookPen size={30} className="mx-auto text-pink/70" />
          <h2 className="mt-4 text-lg font-semibold">
            {search ? 'No notes found' : activeTab === 'archived' ? 'No archived notes yet' : 'A little space for your thoughts'}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
            {search
              ? 'Try another keyword to find what you are looking for.'
              : activeTab === 'archived'
                ? 'Notes you archive will appear here.'
                : 'Start with a thought, an idea, or something you want to remember.'}
          </p>
          {!search && activeTab === 'active' && (
            <button
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pink px-4 py-2.5 text-sm font-semibold text-[#171923]"
            >
              <Plus size={16} />
              Create your first note
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className={`group flex min-h-56 flex-col rounded-2xl border p-5 transition hover:-translate-y-0.5 hover:border-white/15 ${COLOR_STYLES[getColor(note.color)]}`}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[.16em] text-muted">
                  {note.is_pinned && activeTab === 'active' ? 'PINNED NOTE' : 'PERSONAL NOTE'}
                </span>
                <div className="flex items-center gap-1">
                  {activeTab === 'active' && (
                    <button
                      onClick={() => void updateNote(note.id, { is_pinned: !note.is_pinned })}
                      title={note.is_pinned ? 'Unpin note' : 'Pin note'}
                      className={`rounded-lg p-2 transition hover:bg-white/10 ${note.is_pinned ? 'text-pink' : 'text-muted'}`}
                    >
                      <Pin size={15} />
                    </button>
                  )}
                </div>
              </div>

              <button onClick={() => activeTab === 'active' && openEditModal(note)} className="text-left">
                <h2 className="break-words text-lg font-semibold">{note.title}</h2>
                <p className="mt-2 line-clamp-5 whitespace-pre-wrap break-words text-sm leading-6 text-muted">
                  {note.content || 'No additional details.'}
                </p>
              </button>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                <span className="text-[11px] text-muted">
                  Updated {formatDate(note.updated_at)}
                </span>
                <div className="flex items-center gap-1">
                  {activeTab === 'active' ? (
                    <>
                      <button
                        onClick={() => openEditModal(note)}
                        className="rounded-lg px-2.5 py-1.5 text-xs text-muted transition hover:bg-white/10 hover:text-white"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => void updateNote(note.id, { archived: true })}
                        title="Archive note"
                        className="rounded-lg p-2 text-muted transition hover:bg-white/10 hover:text-pink"
                      >
                        <Archive size={15} />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => void updateNote(note.id, { archived: false })}
                      title="Restore note"
                      className="rounded-lg p-2 text-muted transition hover:bg-white/10 hover:text-pink"
                    >
                      <ArchiveRestore size={15} />
                    </button>
                  )}
                  <button
                    onClick={() => void deleteNote(note)}
                    title="Delete note"
                    className="rounded-lg p-2 text-muted transition hover:bg-red-400/10 hover:text-red-300"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#202431] p-5 shadow-2xl sm:p-7">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold tracking-[.18em] text-pink">
                  QUICK THOUGHTS
                </p>
                <h2 className="mt-1 text-xl font-semibold">
                  {editingNote ? 'Edit note' : 'Create a note'}
                </h2>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-muted transition hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveNote} className="space-y-5">
              <div>
                <label htmlFor="note-title" className="mb-2 block text-xs font-medium text-muted">
                  Title
                </label>
                <input
                  id="note-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={160}
                  required
                  placeholder="Give your note a title..."
                  className="w-full rounded-xl border border-white/10 bg-[#171923] px-4 py-3 text-sm outline-none placeholder:text-muted focus:border-pink/50"
                />
                <p className="mt-1 text-right text-[10px] text-muted">{title.length}/160</p>
              </div>

              <div>
                <label htmlFor="note-content" className="mb-2 block text-xs font-medium text-muted">
                  Your thoughts
                </label>
                <textarea
                  id="note-content"
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  rows={6}
                  placeholder="Write anything you want to remember..."
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#171923] px-4 py-3 text-sm leading-6 outline-none placeholder:text-muted focus:border-pink/50"
                />
              </div>

              <div>
                <p className="mb-3 text-xs font-medium text-muted">Note color</p>
                <div className="flex flex-wrap gap-3">
                  {COLORS.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setColor(item.name)}
                      title={item.label}
                      className={`h-8 w-8 rounded-full ${item.className} ${color === item.name ? 'ring-2 ring-white ring-offset-2 ring-offset-[#202431]' : ''
                        }`}
                    />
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
                  disabled={saving || !title.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-pink px-5 py-2.5 text-sm font-semibold text-[#171923] transition hover:bg-[#f1cbd7] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && <LoaderCircle size={15} className="animate-spin" />}
                  {editingNote ? 'Save changes' : 'Create note'}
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
            aria-labelledby="delete-modal-title"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#202431] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-400/10 text-red-300">
              <Trash2 size={25} />
            </div>

            <div className="mt-5 text-center">
              <h2
                id="delete-modal-title"
                className="text-xl font-semibold"
              >
                Delete this note?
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

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Save,
  Trash2,
  Download,
  Search,
  Check,
  Sun,
  Moon,
  NotebookPen,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

export type NoteCategory = 'Startup' | 'AI & ML' | 'Trading' | 'Tech' | 'General';

export interface NoteEntry {
  id: string;
  title: string;
  category: NoteCategory;
  content: string;
  updatedAt: string;
}

const STORAGE_KEY = 'mohanish_portfolio_notes_v1';
const CATEGORIES: NoteCategory[] = ['Startup', 'AI & ML', 'Trading', 'Tech', 'General'];

interface NotesPageProps {
  onNavigateHome: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

function loadNotes(): NoteEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const NotesPage: React.FC<NotesPageProps> = ({
  onNavigateHome,
  isDark,
  onToggleTheme,
}) => {
  const [notes, setNotes] = useState<NoteEntry[]>(() => loadNotes());
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const initial = loadNotes();
    return initial.length > 0 ? initial[0].id : null;
  });

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NoteCategory>('Startup');
  const [content, setContent] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCat, setFilterCat] = useState<NoteCategory | 'All'>('All');
  const [savedNotice, setSavedNotice] = useState(false);

  // Sync editor fields when selected note changes
  useEffect(() => {
    if (!selectedId) {
      setTitle('');
      setCategory('Startup');
      setContent('');
      return;
    }
    const found = notes.find((n) => n.id === selectedId);
    if (found) {
      setTitle(found.title);
      setCategory(found.category);
      setContent(found.content);
    }
  }, [selectedId, notes]);

  const persistNotes = (next: NoteEntry[]) => {
    setNotes(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  };

  const handleSave = () => {
    const cleanTitle = title.trim() || 'Untitled Note';
    const now = new Date().toISOString();

    if (selectedId && notes.some((n) => n.id === selectedId)) {
      const next = notes.map((n) =>
        n.id === selectedId
          ? { ...n, title: cleanTitle, category, content, updatedAt: now }
          : n
      );
      persistNotes(next);
    } else {
      const newNote: NoteEntry = {
        id: `note_${Date.now()}`,
        title: cleanTitle,
        category,
        content,
        updatedAt: now,
      };
      const next = [newNote, ...notes];
      persistNotes(next);
      setSelectedId(newNote.id);
    }

    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleNewNote = () => {
    setSelectedId(null);
    setTitle('');
    setCategory('Startup');
    setContent('');
  };

  const handleDelete = (id: string) => {
    const next = notes.filter((n) => n.id !== id);
    persistNotes(next);
    if (selectedId === id) {
      setSelectedId(next.length > 0 ? next[0].id : null);
    }
  };

  const handleDownloadMarkdown = () => {
    const filename = `${(title.trim() || 'note').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    const md = `# ${title.trim() || 'Untitled Note'}\n\nCategory: ${category}\nUpdated: ${new Date().toLocaleString()}\n\n---\n\n${content}`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Cmd/Ctrl + S shortcut to save note
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      const matchesCat = filterCat === 'All' || n.category === filterCat;
      const matchesQ =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [notes, searchQuery, filterCat]);

  return (
    <div className="blueprint-grid min-h-screen text-neutral-900 dark:text-[#ededed]">
      {/* Notes Top Bar */}
      <header className="sticky top-0 z-30 border-b border-black/10 dark:border-white/10 bg-[#fafafa]/90 dark:bg-[#0a0a0a]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[960px] items-center justify-between gap-4 border-x border-dashed border-black/15 dark:border-white/15 px-5 py-3 sm:px-7">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-neutral-600 dark:text-neutral-300 transition-colors hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Portfolio
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-serif text-xl text-neutral-900 dark:text-white">
              {PORTFOLIO_DATA.profile.firstName} · Notes
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 dark:border-white/15 text-neutral-600 dark:text-neutral-300 hover:border-black/35 dark:hover:border-white/35 cursor-pointer"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </header>

      <div className="flex w-full justify-center">
        <div className="hidden md:block flex-1 diagonal-hatch opacity-70" aria-hidden="true" />

        <main className="w-full max-w-[960px] shrink-0 border-x border-dashed border-black/15 dark:border-white/15 bg-white/95 dark:bg-[#0c0c0c]/95 min-h-[calc(100vh-57px)] px-5 py-7 sm:px-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-black/10 dark:border-white/10 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <NotebookPen className="h-5 w-5 text-neutral-500 dark:text-neutral-400" />
                <h1 className="font-serif text-3xl sm:text-4xl text-neutral-950 dark:text-white">
                  Personal Notes
                </h1>
              </div>
              <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                Write startup ideas, AI/ML learnings, or trading logs manually and save locally in your browser.
              </p>
            </div>

            <button
              type="button"
              onClick={handleNewNote}
              className="inline-flex items-center gap-1.5 self-start rounded-full bg-neutral-900 dark:bg-white px-4 py-2 font-mono text-xs font-medium text-white dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              New Note
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Sidebar: Saved Notes List */}
            <aside className="lg:col-span-4 space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes..."
                  className="w-full rounded-lg border border-black/12 dark:border-white/12 bg-neutral-50 dark:bg-[#121212] pl-8 pr-3 py-2 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:border-black/35 dark:focus:border-white/35 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['All', ...CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCat(cat)}
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] transition-colors cursor-pointer ${
                      filterCat === cat
                        ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-[#0a0a0a]'
                        : 'border-black/12 dark:border-white/12 text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {filteredNotes.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-black/15 dark:border-white/15 p-5 text-center">
                    <p className="font-mono text-xs text-neutral-500">
                      {notes.length === 0
                        ? 'No saved notes yet. Write on the right and click Save.'
                        : 'No matching notes.'}
                    </p>
                  </div>
                ) : (
                  filteredNotes.map((n) => {
                    const active = selectedId === n.id;
                    return (
                      <div
                        key={n.id}
                        className={`group flex items-start justify-between gap-2 rounded-xl border p-3 transition-colors cursor-pointer ${
                          active
                            ? 'border-neutral-900/35 bg-neutral-100 dark:border-white/30 dark:bg-[#181818]'
                            : 'border-black/10 dark:border-white/10 bg-neutral-50 dark:bg-[#111111] hover:border-black/25 dark:hover:border-white/25'
                        }`}
                        onClick={() => setSelectedId(n.id)}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-neutral-900 dark:text-white">
                            {n.title}
                          </p>
                          <p className="mt-1 truncate text-[11px] text-neutral-500">
                            {n.content || 'Empty note'}
                          </p>
                          <p className="mt-1.5 font-mono text-[10px] text-neutral-400">
                            {n.category} ·{' '}
                            {new Date(n.updatedAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(n.id);
                          }}
                          aria-label={`Delete ${n.title}`}
                          className="rounded p-1 text-neutral-400 opacity-70 transition-opacity hover:text-rose-500 group-hover:opacity-100 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Right Editor Pane */}
            <section className="lg:col-span-8 flex flex-col rounded-xl border border-black/12 dark:border-white/12 bg-neutral-50/70 dark:bg-[#111111] p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Note title..."
                  className="w-full bg-transparent font-serif text-2xl sm:text-3xl text-neutral-950 dark:text-white placeholder:text-neutral-400 focus:outline-none"
                />

                <select
                  aria-label="Note category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as NoteCategory)}
                  className="rounded-lg border border-black/12 dark:border-white/15 bg-white dark:bg-[#171717] px-2.5 py-1.5 font-mono text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none shrink-0"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={13}
                placeholder="Start writing your thoughts, startup thesis, AI notes, or stock market journal here..."
                className="mt-4 w-full flex-1 resize-y rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#0b0b0b] p-3.5 font-sans text-sm leading-relaxed text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:border-black/30 dark:focus:border-white/30 focus:outline-none"
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-neutral-500">
                  {content.length} chars · Cmd/Ctrl + S to save
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadMarkdown}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/15 dark:border-white/15 bg-white dark:bg-[#161616] px-3.5 py-1.5 font-mono text-xs text-neutral-700 dark:text-neutral-200 hover:border-black/35 dark:hover:border-white/35 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export .md
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 dark:bg-white px-4 py-1.5 font-mono text-xs font-semibold text-white dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer"
                  >
                    {savedNotice ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5" />
                        Save Note
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>

        <div className="hidden md:block flex-1 diagonal-hatch opacity-70" aria-hidden="true" />
      </div>
    </div>
  );
};

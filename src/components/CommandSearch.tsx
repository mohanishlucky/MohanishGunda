import React, { useEffect, useState } from 'react';
import { Search, X, ArrowUpRight, FolderKanban, Wrench, Mail, FileText } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

interface CommandSearchProps {
  open: boolean;
  onClose: () => void;
  onNavigateNotes: () => void;
}

export const CommandSearch: React.FC<CommandSearchProps> = ({
  open,
  onClose,
  onNavigateNotes,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();

  const sections = [
    { label: 'About', href: '#about', type: 'Section' },
    { label: 'Tech Stack', href: '#tech-stack', type: 'Section' },
    { label: 'Projects', href: '#projects', type: 'Section' },
    { label: 'Experience', href: '#experience', type: 'Section' },
    { label: 'Notes (Dedicated Page)', href: '/notes', type: 'Route' },
    { label: 'Contact', href: '#contact', type: 'Section' },
  ].filter((s) => !q || s.label.toLowerCase().includes(q));

  const projects = PORTFOLIO_DATA.projects.filter(
    (p) =>
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
  );

  const skills = PORTFOLIO_DATA.techStack
    .filter((t) => !q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q))
    .slice(0, 8);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search portfolio"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#111111] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-black/10 dark:border-white/10 px-4 py-3">
          <Search className="h-4 w-4 text-neutral-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, skills, or sections..."
            className="w-full bg-transparent text-sm text-neutral-900 dark:text-white placeholder:text-neutral-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-md p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-3 space-y-4">
          {sections.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 font-mono text-[10px] tracking-wider text-neutral-500">
                SECTIONS
              </p>
              <div className="space-y-0.5">
                {sections.map((sec) => (
                  <a
                    key={sec.href}
                    href={sec.href}
                    onClick={(e) => {
                      if (sec.type === 'Route') {
                        e.preventDefault();
                        onNavigateNotes();
                      }
                      onClose();
                    }}
                    className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs text-neutral-700 dark:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/[0.06]"
                  >
                    <span>{sec.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {projects.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 font-mono text-[10px] tracking-wider text-neutral-500">
                PROJECTS
              </p>
              <div className="space-y-0.5">
                {projects.map((p) => (
                  <a
                    key={p.id}
                    href="#projects"
                    onClick={onClose}
                    className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs text-neutral-700 dark:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/[0.06]"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <FolderKanban className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                      <span className="truncate">{p.title}</span>
                    </span>
                    <span className="font-mono text-[10px] text-neutral-500">{p.year}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {skills.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 font-mono text-[10px] tracking-wider text-neutral-500">
                SKILLS
              </p>
              <div className="flex flex-wrap gap-1.5 px-2">
                {skills.map((s) => (
                  <a
                    key={s.name}
                    href="#tech-stack"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 rounded-md border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] px-2 py-1 font-mono text-[11px] text-neutral-700 dark:text-neutral-300 hover:border-black/25 dark:hover:border-white/25"
                  >
                    <Wrench className="h-3 w-3 text-neutral-400" />
                    {s.name}
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-black/10 dark:border-white/10 pt-2.5 flex items-center justify-between px-2">
            <a
              href={`mailto:${PORTFOLIO_DATA.profile.email}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
            >
              <Mail className="h-3.5 w-3.5" />
              Email Mohanish
            </a>
            <a
              href={PORTFOLIO_DATA.profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
            >
              <FileText className="h-3.5 w-3.5" />
              Resume PDF
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

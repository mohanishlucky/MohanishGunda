import React from 'react';
import { Search, Sun, Moon } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

interface NavbarProps {
  onOpenSearch: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigateNotes: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSearch,
  isDark,
  onToggleTheme,
  onNavigateNotes,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-black/10 dark:border-white/10 bg-[#fafafa]/90 dark:bg-[#0a0a0a]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[760px] items-center justify-between gap-4 border-x border-dashed border-black/15 dark:border-white/15 px-5 py-3 sm:px-7">
        <a
          href="#top"
          aria-label={`${PORTFOLIO_DATA.profile.fullName} — Home`}
          title={PORTFOLIO_DATA.profile.fullName}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 dark:border-white/20 bg-neutral-950 dark:bg-[#141414] font-serif text-base font-semibold tracking-tight text-white shadow-sm transition-transform duration-150 hover:scale-105 whitespace-nowrap shrink-0"
        >
          MG
        </a>

        <div className="flex items-center gap-3 sm:gap-5">
          <nav
            aria-label="Primary navigation"
            className="hidden sm:flex items-center gap-5 text-[13px] font-medium text-neutral-600 dark:text-neutral-400"
          >
            <a
              href="#about"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-neutral-950 dark:hover:text-white"
            >
              About
            </a>
            <a
              href="#tech-stack"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-neutral-950 dark:hover:text-white"
            >
              Tech Stack
            </a>
            <a
              href="#projects"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-neutral-950 dark:hover:text-white"
            >
              Projects
            </a>
            <a
              href="#experience"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-neutral-950 dark:hover:text-white"
            >
              Experience
            </a>
            <a
              href="/notes"
              onClick={(e) => {
                e.preventDefault();
                onNavigateNotes();
              }}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-neutral-950 dark:hover:text-white"
            >
              Notes
            </a>
            <a
              href="#contact"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-neutral-950 dark:hover:text-white"
            >
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/notes"
              onClick={(e) => {
                e.preventDefault();
                onNavigateNotes();
              }}
              className="sm:hidden rounded-full border border-black/15 dark:border-white/15 px-2.5 py-1 font-mono text-[11px] text-neutral-700 dark:text-neutral-300"
            >
              Notes
            </a>

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search portfolio (Cmd+K)"
              title="Search (⌘K)"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 dark:border-white/15 text-neutral-600 dark:text-neutral-300 transition-colors hover:border-black/35 dark:hover:border-white/35 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 dark:border-white/15 text-neutral-600 dark:text-neutral-300 transition-colors hover:border-black/35 dark:hover:border-white/35 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

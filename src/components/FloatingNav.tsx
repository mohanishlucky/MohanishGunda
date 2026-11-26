import React, { useEffect, useState } from 'react';
import {
  User,
  Wrench,
  FolderKanban,
  Briefcase,
  NotebookPen,
  Mail,
  Github,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

interface SectionDef {
  id: string;
  label: string;
  href: string;
  external?: boolean;
  isRoute?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

const ITEMS: SectionDef[] = [
  { id: 'about', label: 'About', href: '#about', icon: User },
  { id: 'tech-stack', label: 'Tech Stack', href: '#tech-stack', icon: Wrench },
  { id: 'projects', label: 'Projects', href: '#projects', icon: FolderKanban },
  { id: 'experience', label: 'Experience', href: '#experience', icon: Briefcase },
  { id: 'notes', label: 'Notes', href: '/notes', isRoute: true, icon: NotebookPen },
  { id: 'contact', label: 'Contact', href: '#contact', icon: Mail },
  {
    id: 'github',
    label: 'GitHub',
    href: PORTFOLIO_DATA.profile.githubUrl,
    external: true,
    icon: Github,
  },
];

interface FloatingNavProps {
  onNavigateNotes: () => void;
}

export const FloatingNav: React.FC<FloatingNavProps> = ({ onNavigateNotes }) => {
  const [activeId, setActiveId] = useState<string>('about');
  const [hoverExpanded, setHoverExpanded] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);

  const isExpanded = hoverExpanded || pinnedOpen;

  useEffect(() => {
    const sectionIds = ITEMS.filter((item) => !item.external && !item.isRoute).map(
      (i) => i.id
    );

    const updateActiveFromScroll = () => {
      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 60) {
        setActiveId('contact');
        return;
      }

      const triggerY = window.scrollY + window.innerHeight * 0.35;
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= triggerY) {
          current = id;
        }
      }
      setActiveId(current);
    };

    updateActiveFromScroll();
    window.addEventListener('scroll', updateActiveFromScroll, { passive: true });
    window.addEventListener('resize', updateActiveFromScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActiveFromScroll);
      window.removeEventListener('resize', updateActiveFromScroll);
    };
  }, []);

  return (
    <>
      {/* Desktop (lg+): Centered clean icon rail when closed; expands smoothly to "ON THIS PAGE" on hover or toggle click */}
      <aside
        aria-label="On this page navigation"
        onMouseEnter={() => setHoverExpanded(true)}
        onMouseLeave={() => setHoverExpanded(false)}
        className={`hidden lg:flex fixed right-4 xl:right-7 top-1/2 -translate-y-1/2 z-30 flex-col rounded-2xl p-1.5 transition-all duration-200 ${
          isExpanded
            ? 'w-44 border border-black/12 dark:border-white/15 bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md shadow-2xl'
            : 'w-11 border border-transparent bg-transparent'
        }`}
      >
        <div
          className={`flex items-center justify-between overflow-hidden transition-all duration-200 ${
            isExpanded ? 'mb-1.5 px-2.5 pt-1 max-h-6 opacity-100' : 'mb-0 max-h-0 opacity-0'
          }`}
        >
          <span className="font-mono text-[10px] tracking-[0.16em] text-neutral-500 whitespace-nowrap">
            ON THIS PAGE
          </span>
          <button
            type="button"
            onClick={() => {
              setPinnedOpen(false);
              setHoverExpanded(false);
            }}
            aria-label="Collapse navigation"
            className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {ITEMS.map(({ id, label, href, external, isRoute, icon: Icon }) => {
            const isActive = activeId === id;
            return (
              <a
                key={id}
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                onClick={
                  isRoute
                    ? (e) => {
                        e.preventDefault();
                        onNavigateNotes();
                      }
                    : undefined
                }
                aria-label={label}
                title={!isExpanded ? label : undefined}
                className={`flex h-9 items-center rounded-xl transition-colors duration-150 ${
                  isExpanded ? 'justify-start gap-2.5 px-2.5' : 'justify-center px-0'
                } ${
                  isActive
                    ? 'bg-black/[0.08] dark:bg-white/[0.1] font-medium text-neutral-950 dark:text-white'
                    : 'text-neutral-500 hover:bg-black/[0.05] dark:hover:bg-white/[0.06] hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? 'text-neutral-950 dark:text-white'
                      : 'text-neutral-500 dark:text-neutral-400'
                  }`}
                />
                {isExpanded && (
                  <span className="text-xs whitespace-nowrap">{label}</span>
                )}
              </a>
            );
          })}
        </nav>

        {!isExpanded && (
          <button
            type="button"
            onClick={() => setPinnedOpen(true)}
            aria-label="Expand navigation menu"
            title="Expand menu"
            className="mt-1 flex h-7 w-full items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-black/5 dark:hover:bg-white/[0.06] hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
        )}
      </aside>

      {/* Mobile: Compact bottom bar */}
      <nav
        aria-label="Mobile section navigation"
        className="lg:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 rounded-full border border-black/15 dark:border-white/15 bg-white/95 dark:bg-[#111111]/95 px-2 py-1.5 backdrop-blur-md shadow-2xl"
      >
        {ITEMS.filter((i) => !i.external).map(({ id, label, href, isRoute, icon: Icon }) => {
          const isActive = activeId === id;
          return (
            <a
              key={id}
              href={href}
              onClick={
                isRoute
                  ? (e) => {
                      e.preventDefault();
                      onNavigateNotes();
                    }
                  : undefined
              }
              aria-label={label}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-150 ${
                isActive
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-[#0a0a0a]'
                  : 'text-neutral-500 dark:text-neutral-400 hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Icon className="h-4 w-4" />
            </a>
          );
        })}
      </nav>
    </>
  );
};

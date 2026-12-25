import React, { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  FileText,
  ExternalLink,
  Award,
  GraduationCap,
  X,
  ArrowDown,
} from 'lucide-react';
import {
  PORTFOLIO_DATA,
  TechCategory,
  ProjectCategory,
} from './data/portfolio';
import { Navbar } from './components/Navbar';
import { LanyardIdCard } from './components/LanyardIdCard';
import { ProjectPreview } from './components/ProjectPreview';
import { FloatingNav } from './components/FloatingNav';
import { Reveal } from './components/Reveal';
import { TechBadgeIcon } from './components/TechBadgeIcon';
import { HangingComingSoonBoard, HangingHireMeSign } from './components/HangingSign';
import { YouCursor } from './components/YouCursor';
import { CommandSearch } from './components/CommandSearch';
import { ContactModal } from './components/ContactModal';
import { NotesPage } from './components/NotesPage';
import { PageLoader } from './components/PageLoader';
import { MagneticText } from './components/MagneticText';

const SectionDivider: React.FC = () => (
  <div
    className="w-full border-y border-black/10 dark:border-white/10 diagonal-hatch"
    aria-hidden="true"
  >
    <div className="relative mx-auto h-6 w-full max-w-[760px] border-x border-dashed border-black/15 dark:border-white/15">
      <span className="absolute -left-[3.5px] -top-[3.5px] h-1.5 w-1.5 rounded-full border border-neutral-400 dark:border-neutral-500 bg-[#fafafa] dark:bg-[#0a0a0a]" />
      <span className="absolute -right-[3.5px] -top-[3.5px] h-1.5 w-1.5 rounded-full border border-neutral-400 dark:border-neutral-500 bg-[#fafafa] dark:bg-[#0a0a0a]" />
      <span className="absolute -left-[3.5px] -bottom-[3.5px] h-1.5 w-1.5 rounded-full border border-neutral-400 dark:border-neutral-500 bg-[#fafafa] dark:bg-[#0a0a0a]" />
      <span className="absolute -right-[3.5px] -bottom-[3.5px] h-1.5 w-1.5 rounded-full border border-neutral-400 dark:border-neutral-500 bg-[#fafafa] dark:bg-[#0a0a0a]" />
    </div>
  </div>
);

const ColumnBand: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="w-full">
    <div className="mx-auto w-full max-w-[760px] border-x border-dashed border-black/15 dark:border-white/15 bg-white/95 dark:bg-[#0c0c0c]/95">
      {children}
    </div>
  </div>
);

function renderContactIcon(icon: 'github' | 'linkedin' | 'mail' | 'file') {
  const cls =
    'h-4 w-4 text-neutral-600 dark:text-neutral-300 transition-colors group-hover:text-neutral-950 dark:group-hover:text-white';
  switch (icon) {
    case 'github':
      return <Github className={cls} />;
    case 'linkedin':
      return <Linkedin className={cls} />;
    case 'mail':
      return <Mail className={cls} />;
    case 'file':
      return <FileText className={cls} />;
  }
}

export default function App() {
  const [route, setRoute] = useState<'home' | 'notes'>(() =>
    window.location.pathname === '/notes' ? 'notes' : 'home'
  );
  const [activeTechTab, setActiveTechTab] = useState<TechCategory>('All');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [activeProjectFilter, setActiveProjectFilter] = useState<ProjectCategory>('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);

  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!selectedTech) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedTech(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedTech]);

  const navigateTo = useCallback((target: 'home' | 'notes') => {
    const nextPath = target === 'notes' ? '/notes' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname === '/notes' ? 'notes' : 'home');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Global Cmd/Ctrl+K shortcut to open search on home page
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (route === 'home' && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [route]);

  const filteredTech =
    activeTechTab === 'All'
      ? PORTFOLIO_DATA.techStack
      : PORTFOLIO_DATA.techStack.filter((item) => item.category === activeTechTab);

  const filteredProjects =
    activeProjectFilter === 'All'
      ? PORTFOLIO_DATA.projects
      : PORTFOLIO_DATA.projects.filter((item) => item.category === activeProjectFilter);

  const getMatchCountForTech = useCallback(
    (techName: string) =>
      PORTFOLIO_DATA.projects.filter((p) => p.techUsed.includes(techName)).length,
    []
  );

  const selectedMatchCount = selectedTech ? getMatchCountForTech(selectedTech) : 0;

  const doesTagMatchSelected = (tag: string, techName: string) => {
    const t = tag.toLowerCase();
    const s = techName.toLowerCase();
    if (t === s) return true;
    if (s === 'u-boot & buildroot') return t.includes('u-boot') || t.includes('buildroot');
    if (s === 'linux character drivers') return t.includes('kernel driver');
    if (s === 'uart / spi / i2c') return t === 'i2c' || t === 'spi' || t === 'uart';
    if (s === 'arduino') return t.includes('arduino');
    if (s === 'c++') return t.includes('c++');
    if (s === 'esp32') return t === 'esp32' || t.startsWith('esp32');
    return false;
  };

  const handleTechBadgeClick = (techName: string) => {
    if (selectedTech === techName) {
      setSelectedTech(null);
      return;
    }
    setSelectedTech(techName);
    if (getMatchCountForTech(techName) > 0) {
      setActiveProjectFilter('All');
    }
  };

  const scrollToProjects = () => {
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <PageLoader />
      <YouCursor />
      {route === 'notes' ? (
        <motion.div
          key="notes-route"
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <NotesPage
            onNavigateHome={() => navigateTo('home')}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
          />
        </motion.div>
      ) : (
        <motion.div
          key="home-route"
          id="top"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="blueprint-grid min-h-screen text-neutral-900 dark:text-[#ededed]"
        >
      <CommandSearch
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigateNotes={() => navigateTo('notes')}
      />
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
      <Navbar
        onOpenSearch={() => setSearchOpen(true)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onNavigateNotes={() => navigateTo('notes')}
      />
      <FloatingNav onNavigateNotes={() => navigateTo('notes')} />

      {/* Centered Narrow Column (~760px) with Full-Width Horizontal Diagonal-Hatch Background Bands */}
      <main className="w-full overflow-x-clip">
        {/* HANGING LANYARD ID CARD HERO */}
        <ColumnBand>
          <section id="about" className="scroll-mt-16 px-2 sm:px-5">
            <LanyardIdCard onNavigateNotes={() => navigateTo('notes')} />
          </section>
        </ColumnBand>

        <SectionDivider />

        {/* CONTACT STRIP */}
        <ColumnBand>
          <section className="px-5 py-6 sm:px-7">
            <Reveal>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {PORTFOLIO_DATA.contactLinks.map((item) => {
                  const isMail = item.icon === 'mail';
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      onClick={
                        isMail
                          ? (e) => {
                              e.preventDefault();
                              setContactOpen(true);
                            }
                          : undefined
                      }
                      className="group flex items-center justify-between gap-2 rounded-xl border border-black/10 dark:border-white/10 bg-neutral-50 dark:bg-[#111111] px-3.5 py-3 transition-all duration-150 hover:border-black/25 dark:hover:border-white/25 hover:bg-neutral-100 dark:hover:bg-[#161616] dark:hover:shadow-[0_0_24px_rgba(255,255,255,0.04)]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {renderContactIcon(item.icon)}
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-neutral-900 dark:text-neutral-100 whitespace-nowrap">
                            {item.label}
                          </p>
                          <p className="truncate font-mono text-[10px] text-neutral-500">
                            {item.handle}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-neutral-400 dark:text-neutral-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-neutral-900 dark:group-hover:text-neutral-200" />
                    </a>
                  );
                })}
              </div>
            </Reveal>
          </section>
        </ColumnBand>

        <SectionDivider />

        {/* TECH STACK */}
        <ColumnBand>
          <section id="tech-stack" className="scroll-mt-16 px-5 py-8 sm:px-7 sm:py-10">
            <Reveal>
              <div className="flex flex-col gap-4">
                <div>
                  <h2 className="font-serif text-3xl text-neutral-950 dark:text-white">
                    Tech Stack
                  </h2>
                  <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                    Click any tool to highlight the projects built with it.
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Filter tech stack by category"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {PORTFOLIO_DATA.techCategories.map((category) => {
                    const active = activeTechTab === category;
                    return (
                      <button
                        key={category}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setActiveTechTab(category)}
                        className={`rounded-full border px-3 py-1 font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-[#0a0a0a] font-medium'
                            : 'border-black/12 dark:border-white/12 bg-neutral-100/70 dark:bg-[#111111] text-neutral-600 dark:text-neutral-400 hover:border-black/30 dark:hover:border-white/25 hover:text-neutral-950 dark:hover:text-neutral-200'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {filteredTech.map((tech) => {
                  const isSelected = selectedTech === tech.name;
                  const matchCount = getMatchCountForTech(tech.name);
                  return (
                    <button
                      key={tech.name}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleTechBadgeClick(tech.name)}
                      title={
                        matchCount > 0
                          ? `Highlight ${matchCount} ${matchCount === 1 ? 'project' : 'projects'} using ${tech.name}`
                          : `No published projects tagged with ${tech.name} yet`
                      }
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? 'border-red-500 bg-red-500/12 text-red-700 dark:border-red-400 dark:bg-red-500/16 dark:text-red-200 ring-1 ring-red-500/35 shadow-[0_0_16px_rgba(239,68,68,0.16)]'
                          : matchCount > 0
                            ? 'border-black/15 dark:border-white/18 bg-neutral-50 dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 hover:border-red-500/50 dark:hover:border-red-400/50 hover:bg-neutral-100 dark:hover:bg-[#171717]'
                            : 'border-black/10 dark:border-white/10 bg-neutral-50/70 dark:bg-[#111111] text-neutral-600 dark:text-neutral-400 hover:border-black/25 dark:hover:border-white/25 hover:text-neutral-900 dark:hover:text-neutral-200'
                      }`}
                    >
                      <TechBadgeIcon brandKey={tech.brandKey} />
                      <span className="whitespace-nowrap">{tech.name}</span>
                      {matchCount > 0 && (
                        <span
                          className={`font-mono text-[10px] tabular-nums leading-none ${
                            isSelected
                              ? 'font-semibold text-red-600 dark:text-red-300'
                              : 'text-neutral-400 dark:text-neutral-500'
                          }`}
                        >
                          {matchCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedTech && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-500/30 bg-red-500/[0.06] px-3.5 py-2 text-xs text-neutral-800 dark:text-neutral-200">
                  <span className="font-mono text-[11px]">
                    {selectedMatchCount > 0 ? (
                      <>
                        Highlighting{' '}
                        <strong className="font-semibold text-red-600 dark:text-red-400">
                          {selectedMatchCount}{' '}
                          {selectedMatchCount === 1 ? 'project' : 'projects'}
                        </strong>{' '}
                        built with <strong>{selectedTech}</strong>
                      </>
                    ) : (
                      <>
                        No published projects tagged with{' '}
                        <strong>{selectedTech}</strong> yet — more builds shipping soon.
                      </>
                    )}
                  </span>
                  <div className="flex items-center gap-3">
                    {selectedMatchCount > 0 && (
                      <button
                        type="button"
                        onClick={scrollToProjects}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                      >
                        View projects
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedTech(null)}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </Reveal>
          </section>
        </ColumnBand>

        <SectionDivider />

        {/* PROJECTS */}
        <ColumnBand>
          <section id="projects" className="scroll-mt-16 px-5 py-8 sm:px-7 sm:py-10">
            <Reveal>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-serif text-3xl text-neutral-950 dark:text-white">
                    Projects
                  </h2>
                  <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                    Selected embedded Linux systems and connected IoT builds.
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Filter projects by category"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {PORTFOLIO_DATA.projectCategories.map((category) => {
                    const active = activeProjectFilter === category;
                    return (
                      <button
                        key={category}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setActiveProjectFilter(category)}
                        className={`rounded-full border px-3 py-1 font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-[#0a0a0a] font-medium'
                            : 'border-black/12 dark:border-white/12 bg-neutral-100/70 dark:bg-[#111111] text-neutral-600 dark:text-neutral-400 hover:border-black/30 dark:hover:border-white/25 hover:text-neutral-950 dark:hover:text-neutral-200'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedTech && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-black/10 dark:border-white/10 bg-neutral-50 dark:bg-[#141414] px-3.5 py-2 font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
                  <span>
                    {selectedMatchCount > 0 ? (
                      <>
                        Filtered highlight:{' '}
                        <strong className="text-red-600 dark:text-red-400">
                          {selectedTech}
                        </strong>{' '}
                        ({selectedMatchCount} matching{' '}
                        {selectedMatchCount === 1 ? 'project' : 'projects'})
                      </>
                    ) : (
                      <>
                        No published projects use{' '}
                        <strong className="text-neutral-900 dark:text-white">
                          {selectedTech}
                        </strong>{' '}
                        yet
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedTech(null)}
                    className="inline-flex items-center gap-1 text-neutral-500 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                    Reset
                  </button>
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {filteredProjects.map((project) => {
                  const isHighlighted =
                    selectedTech !== null && project.techUsed.includes(selectedTech);
                  const isDimmed = selectedTech !== null && !isHighlighted;
                  return (
                  <article
                    key={project.id}
                    className={`group flex flex-col overflow-hidden rounded-xl border bg-white dark:bg-[#111111] transition-all duration-200 ${
                      isHighlighted
                        ? 'border-red-500/80 ring-1 ring-red-500/40 shadow-[0_0_28px_rgba(239,68,68,0.18)]'
                        : isDimmed
                          ? 'border-black/10 dark:border-white/10 opacity-40 hover:opacity-85'
                          : 'border-black/12 dark:border-white/12 hover:border-black/30 dark:hover:border-white/25 dark:hover:shadow-[0_0_28px_rgba(255,255,255,0.04)]'
                    }`}
                  >
                    {/* Preview Image */}
                    <div className="relative aspect-[2/1] w-full overflow-hidden border-b border-black/10 dark:border-white/10">
                      <ProjectPreview variant={project.previewVariant} title={project.title} />
                    </div>

                    {/* Card Content */}
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {isHighlighted && (
                            <span className="inline-flex items-center rounded-full border border-red-500/45 bg-red-500/12 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-red-600 dark:text-red-300">
                              MATCH
                            </span>
                          )}
                          {project.isLive && (
                            <span className="inline-flex items-center rounded-full border border-emerald-600/35 dark:border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium tracking-wide text-emerald-700 dark:text-emerald-400">
                              LIVE
                            </span>
                          )}
                          {project.isFeatured && (
                            <span className="inline-flex items-center rounded-full border border-amber-600/35 dark:border-amber-500/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-medium tracking-wide text-amber-700 dark:text-amber-300">
                              FEATURED
                            </span>
                          )}
                          <span className="font-mono text-[11px] text-neutral-500">
                            {project.category}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] tabular-nums text-neutral-500">
                          {project.year}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-base font-semibold leading-snug text-neutral-950 dark:text-white">
                        {project.title}
                      </h3>

                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                        {project.description}
                      </p>

                      {/* Tech Tags */}
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => {
                          const tagMatch =
                            selectedTech !== null &&
                            doesTagMatchSelected(tag, selectedTech);
                          return (
                            <span
                              key={tag}
                              className={`rounded border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                                tagMatch
                                  ? 'border-red-500/60 bg-red-500/14 font-semibold text-red-700 dark:text-red-300'
                                  : 'border-black/10 dark:border-white/10 bg-neutral-100 dark:bg-[#161616] text-neutral-700 dark:text-neutral-300'
                              }`}
                            >
                              {tag}
                            </span>
                          );
                        })}
                      </div>

                      {/* Website & GitHub Icons */}
                      <div className="mt-4 flex items-center justify-between border-t border-black/10 dark:border-white/10 pt-3">
                        <span className="font-mono text-[10px] text-neutral-500">
                          Hardware / Firmware
                        </span>
                        <div className="flex items-center gap-2">
                          {project.liveUrl ? (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open live site for ${project.title}`}
                              className="rounded-md border border-black/12 dark:border-white/12 p-1.5 text-neutral-500 dark:text-neutral-400 transition-colors hover:border-black/35 dark:hover:border-white/30 hover:text-neutral-950 dark:hover:text-white"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            <span
                              title="Live URL not added yet"
                              className="rounded-md border border-black/5 dark:border-white/5 p-1.5 text-neutral-300 dark:text-neutral-600"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </span>
                          )}

                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open GitHub for ${project.title}`}
                              className="rounded-md border border-black/12 dark:border-white/12 p-1.5 text-neutral-500 dark:text-neutral-400 transition-colors hover:border-black/35 dark:hover:border-white/30 hover:text-neutral-950 dark:hover:text-white"
                            >
                              <Github className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                  );
                })}
              </div>

              <div className="mt-8">
                <HangingComingSoonBoard
                  label="BUILDING FULL STACK & AI / ML PROJECTS"
                  sublabel="Next.js, AI Agents, RAG pipelines, and scalable web apps — shipping soon"
                />
              </div>
            </Reveal>
          </section>
        </ColumnBand>

        <SectionDivider />

        {/* EXPERIENCE: Hanging Coming Soon Board */}
        <ColumnBand>
          <section id="experience" className="scroll-mt-16 px-5 py-8 sm:px-7 sm:py-10">
            <Reveal>
              <div className="flex items-baseline justify-between">
                <div>
                  <h2 className="font-serif text-3xl text-neutral-950 dark:text-white">
                    Experience
                  </h2>
                  <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                    Internships, ventures, and industry work.
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <HangingComingSoonBoard />
              </div>

              {/* Education & Certifications */}
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-black/10 dark:border-white/10 bg-neutral-50 dark:bg-[#111111] p-4">
                  <div className="flex items-center gap-2 text-neutral-900 dark:text-white">
                    <GraduationCap className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                    <h3 className="text-sm font-semibold">Education</h3>
                  </div>
                  <div className="mt-3 space-y-3">
                    {PORTFOLIO_DATA.education.map((edu) => (
                      <div
                        key={edu.degree}
                        className="border-b border-black/5 dark:border-white/5 pb-2.5 last:border-0 last:pb-0"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-xs font-medium text-neutral-900 dark:text-neutral-200">
                            {edu.degree}
                          </p>
                          <span className="font-mono text-[10px] tabular-nums text-neutral-500 shrink-0">
                            {edu.year}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-neutral-600 dark:text-neutral-400">
                          {edu.institution}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-black/10 dark:border-white/10 bg-neutral-50 dark:bg-[#111111] p-4">
                  <div className="flex items-center gap-2 text-neutral-900 dark:text-white">
                    <Award className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                    <h3 className="text-sm font-semibold">Certifications</h3>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {PORTFOLIO_DATA.certifications.map((cert) => (
                      <a
                        key={cert.title}
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between rounded-lg border border-black/5 dark:border-white/5 bg-white dark:bg-[#151515] px-3 py-2.5 text-xs text-neutral-700 dark:text-neutral-300 transition-colors hover:border-black/20 dark:hover:border-white/20 hover:text-neutral-950 dark:hover:text-white"
                      >
                        <div>
                          <p className="font-medium text-neutral-900 dark:text-neutral-100">
                            {cert.title}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-neutral-500">
                            {cert.issuer} · {cert.year}
                          </p>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 dark:text-neutral-500 group-hover:text-neutral-950 dark:group-hover:text-white" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </section>
        </ColumnBand>

        <SectionDivider />

        {/* HANGING "HIRE ME" NEON SIGN BAND */}
        <ColumnBand>
          <HangingHireMeSign
            href={`mailto:${PORTFOLIO_DATA.profile.email}`}
            onOpenContact={() => setContactOpen(true)}
          />

          {/* FOOTER: Scrolled Too Far */}
          <footer id="contact" className="scroll-mt-16 px-5 pt-10 pb-28 sm:px-7 lg:py-12">
            <Reveal>
              <div className="flex flex-col items-center text-center">
                <h2 className="font-serif text-4xl text-neutral-950 dark:text-white sm:text-5xl">
                  {PORTFOLIO_DATA.footer.heading}
                </h2>
                <p className="mt-2.5 max-w-md text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                  {PORTFOLIO_DATA.footer.subtext}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setContactOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-neutral-900 dark:bg-white px-5 py-2.5 text-xs font-semibold text-white dark:text-[#0a0a0a] transition-all duration-150 hover:opacity-90 dark:hover:shadow-[0_0_24px_rgba(255,255,255,0.18)] cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {PORTFOLIO_DATA.footer.ctaLabel}
                  </button>
                  <a
                    href={PORTFOLIO_DATA.profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/15 dark:border-white/15 bg-neutral-50 dark:bg-[#111111] px-4 py-2.5 font-mono text-xs text-neutral-700 dark:text-neutral-300 transition-colors hover:border-black/35 dark:hover:border-white/30 hover:text-neutral-950 dark:hover:text-white"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Resume PDF
                  </a>
                </div>

                <blockquote className="mt-8 max-w-lg font-serif text-xl italic text-neutral-700 dark:text-neutral-300 sm:text-2xl">
                  <MagneticText text={PORTFOLIO_DATA.footer.quote} radius={76} maxLift={9} />
                </blockquote>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-[11px] text-neutral-500">
                  <span>{PORTFOLIO_DATA.profile.fullName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{PORTFOLIO_DATA.profile.email}</span>
                  <span aria-hidden="true">·</span>
                  <span>{PORTFOLIO_DATA.profile.phone}</span>
                </div>
              </div>
            </Reveal>
          </footer>
        </ColumnBand>
      </main>
        </motion.div>
      )}
    </>
  );
}

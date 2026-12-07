import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart2,
  BookOpen,
  Bot,
  Calendar,
  ChevronRight,
  Compass,
  FlaskConical,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Swords,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useProgress } from '../../context/ProgressContext';
import { ALL_LESSONS } from '../../data/learningPaths';
import { PRACTICE_QUESTIONS } from '../../data/questions';
import { CODING_CHALLENGES } from '../../data/codingChallenges';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/learn', label: 'Learning Paths', icon: BookOpen },
  { to: '/visual-lab', label: 'Visual Lab', icon: FlaskConical },
  { to: '/practice', label: 'Practice Arena', icon: Swords },
  { to: '/daily-challenge', label: 'Daily Challenge', icon: Calendar },
  { to: '/achievements', label: 'Achievements', icon: Award },
  { to: '/analytics', label: 'Analytics', icon: BarChart2 },
  { to: '/mentor', label: 'AI Mentor', icon: Bot },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Overview',
  '/learn': 'Learning Paths',
  '/visual-lab': 'Visual Lab',
  '/practice': 'Practice Arena',
  '/daily-challenge': 'Daily Challenge',
  '/achievements': 'Achievements',
  '/analytics': 'Analytics',
  '/mentor': 'AI Mentor',
  '/settings': 'Settings',
};

interface SearchResultItem {
  id: string;
  title: string;
  category: string;
  to: string;
}

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { progress, rankInfo, toggleTheme, achievementToasts, dismissToast } = useProgress();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setSearchFocused(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo<SearchResultItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: SearchResultItem[] = [];

    for (const lesson of ALL_LESSONS) {
      if (
        lesson.title.toLowerCase().includes(q) ||
        lesson.language.toLowerCase().includes(q) ||
        lesson.subtitle.toLowerCase().includes(q)
      ) {
        results.push({
          id: lesson.id,
          title: lesson.title,
          category: `${lesson.language.toUpperCase()} Lesson`,
          to: `/learn/${lesson.language}/${lesson.id}`,
        });
      }
    }

    const labTopics = [
      { id: 'lab-bubble', title: 'Bubble Sort Visualization', category: 'Visual Lab • Sorting', to: '/visual-lab?tab=sorting&algo=bubble' },
      { id: 'lab-merge', title: 'Merge Sort Visualization', category: 'Visual Lab • Sorting', to: '/visual-lab?tab=sorting&algo=merge' },
      { id: 'lab-quick', title: 'Quick Sort Visualization', category: 'Visual Lab • Sorting', to: '/visual-lab?tab=sorting&algo=quick' },
      { id: 'lab-binary', title: 'Binary Search Visualization', category: 'Visual Lab • Searching', to: '/visual-lab?tab=searching&algo=binary' },
      { id: 'lab-bst', title: 'Binary Search Tree (BST)', category: 'Visual Lab • Data Structures', to: '/visual-lab?tab=ds&ds=bst' },
      { id: 'lab-graph', title: 'Graph BFS & DFS Traversal', category: 'Visual Lab • Data Structures', to: '/visual-lab?tab=ds&ds=graph' },
    ];
    for (const item of labTopics) {
      if (item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)) {
        results.push(item);
      }
    }

    for (const ch of CODING_CHALLENGES) {
      if (ch.title.toLowerCase().includes(q) || ch.category.toLowerCase().includes(q)) {
        results.push({
          id: ch.id,
          title: ch.title,
          category: `Coding Challenge • ${ch.category}`,
          to: `/practice?category=${encodeURIComponent(ch.category)}`,
        });
      }
    }

    for (const question of PRACTICE_QUESTIONS) {
      if (
        question.title.toLowerCase().includes(q) ||
        question.category.toLowerCase().includes(q)
      ) {
        results.push({
          id: question.id,
          title: question.title,
          category: `Concept Drill • ${question.category}`,
          to: `/practice?mode=drills&category=${encodeURIComponent(question.category)}`,
        });
      }
    }

    return results.slice(0, 7);
  }, [searchQuery]);

  const breadcrumbs = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments.length === 0) return [{ label: 'Overview', to: '/' }];
    const items = [{ label: 'Home', to: '/' }];
    if (segments[0] === 'learn') {
      items.push({ label: 'Learning Paths', to: '/learn' });
      if (segments[1]) {
        items.push({ label: segments[1].toUpperCase(), to: `/learn?lang=${segments[1]}` });
      }
      if (segments[2]) {
        const lesson = ALL_LESSONS.find((l) => l.id === segments[2]);
        items.push({ label: lesson ? lesson.title : segments[2], to: location.pathname });
      }
    } else {
      const basePath = `/${segments[0]}`;
      items.push({ label: ROUTE_TITLES[basePath] ?? segments[0], to: basePath });
    }
    return items;
  }, [location.pathname]);

  const currentPageTitle = useMemo(() => {
    if (location.pathname.startsWith('/learn/')) {
      const parts = location.pathname.split('/').filter(Boolean);
      const lesson = parts[2] ? ALL_LESSONS.find((l) => l.id === parts[2]) : undefined;
      return lesson ? lesson.title : 'Lesson';
    }
    return ROUTE_TITLES[location.pathname] ?? 'CODEARENA';
  }, [location.pathname]);

  const initialLetter = progress.settings.learnerName.trim().charAt(0).toUpperCase() || 'L';

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[var(--bg-surface)]">
      <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--border-subtle)] shrink-0">
        <Link to="/" className="focus:outline-none">
          <BrandLogo />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Primary Navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-navy-900 text-white dark:bg-sky-500/15 dark:text-sky-300'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3.5 border-t border-[var(--border-subtle)] shrink-0">
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              {rankInfo.current.name}
            </span>
            <span className="font-mono font-medium text-sky-600 dark:text-sky-400 tabular-nums">
              {progress.xp} XP
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
              style={{ width: `${rankInfo.progressPercent}%` }}
            />
          </div>
          <p className="text-[11px] text-[var(--text-tertiary)]">
            {rankInfo.next
              ? `${rankInfo.xpToNext} XP to ${rankInfo.next.name}`
              : 'Top rank achieved'}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 bg-[var(--bg-surface)] border-r border-[var(--border-subtle)]">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[82vw] h-full border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[var(--bg-surface)]/95 backdrop-blur-sm border-b border-[var(--border-subtle)] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="hidden sm:flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                {breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={crumb.to + idx}>
                    {idx > 0 && <ChevronRight className="w-3 h-3 shrink-0" />}
                    <Link
                      to={crumb.to}
                      className="hover:text-[var(--text-primary)] truncate max-w-[160px]"
                    >
                      {crumb.label}
                    </Link>
                  </React.Fragment>
                ))}
              </div>
              <h1 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] truncate">
                {currentPageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Global Search */}
            <div ref={searchRef} className="relative hidden md:block w-64">
              <Search className="w-4 h-4 text-[var(--text-tertiary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onFocus={() => setSearchFocused(true)}
                placeholder="Search lessons, algorithms..."
                aria-label="Search lessons, algorithms, and questions"
                className="w-full pl-9 pr-3 py-1.5 text-sm rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              {searchFocused && searchQuery.trim() !== '' && (
                <div className="absolute right-0 mt-1.5 w-80 arena-card shadow-elevated z-50 py-1.5 max-h-80 overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <div className="px-3.5 py-3 text-xs text-[var(--text-tertiary)]">
                      No matching lessons or topics found.
                    </div>
                  ) : (
                    searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => {
                          navigate(res.to);
                          setSearchQuery('');
                          setSearchFocused(false);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-[var(--bg-elevated)] flex items-start gap-2.5 transition-colors"
                      >
                        <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400 mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {res.title}
                          </p>
                          <p className="text-xs text-[var(--text-tertiary)]">{res.category}</p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${progress.settings.theme === 'dark' ? 'light' : 'dark'} theme`}
              className="p-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              {progress.settings.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* User Profile Pill */}
            <Link
              to="/settings"
              className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] transition-colors"
              title="Learner Profile & Settings"
            >
              <span className="w-6 h-6 rounded-full bg-navy-900 dark:bg-sky-600 text-white text-xs font-semibold flex items-center justify-center">
                {initialLetter}
              </span>
              <span className="hidden sm:inline text-xs font-medium text-[var(--text-primary)] max-w-[96px] truncate">
                {progress.settings.learnerName}
              </span>
            </Link>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto min-w-0">
          {children}
        </main>
      </div>

      {/* Achievement Toast Notifications */}
      {achievementToasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]"
        >
          {achievementToasts.map((toast) => (
            <div
              key={toast.id}
              className="arena-card p-3.5 shadow-elevated border-l-4 border-l-emerald-500 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Achievement Unlocked (+{toast.achievement.xpBonus} XP)
                  </p>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {toast.achievement.title}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {toast.achievement.description}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

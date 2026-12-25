import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Globe2,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import OpportunityCard from '../components/OpportunityCard';
import SkeletonCard from '../components/SkeletonCard';
import {
  BRAND,
  CATEGORIES,
  EDUCATION_LEVELS,
  FUNDING_TYPES,
  OPPORTUNITY_COLUMNS,
  SUPABASE_TABLE,
} from '../lib/constants';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { trackEvent } from '../lib/analytics';
import { getDeadlineInfo } from '../utils/formatters';

export default function HomePage() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedFunding, setSelectedFunding] = useState('All');

  const fetchOpportunities = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data, error: queryError } = await supabase
        .from(SUPABASE_TABLE)
        .select(OPPORTUNITY_COLUMNS)
        .order('created_at', { ascending: false });

      if (queryError) throw queryError;

      // Hide expired opportunities automatically on the public listing
      const openOnly = (data ?? []).filter(
        (item) => !getDeadlineInfo(item.deadline).isExpired
      );

      setOpportunities(openOnly);
    } catch (err) {
      setError(err?.message || 'Unable to load opportunities right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  const filteredOpportunities = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return opportunities.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (selectedLevel !== 'All' && item.level !== selectedLevel) {
        return false;
      }
      if (selectedFunding !== 'All' && item.funding_type !== selectedFunding) {
        return false;
      }
      if (query) {
        const haystack = [item.title, item.country, item.description]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [opportunities, searchQuery, selectedCategory, selectedLevel, selectedFunding]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'All' ||
    selectedLevel !== 'All' ||
    selectedFunding !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSelectedFunding('All');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="flex-1">
        {/* Dynamic Mission Branding Area */}
        <section className="mission-banner relative overflow-hidden border-b border-gold-400/25 text-white">
          {/* Subtle Dot Grid & Ambient Glows */}
          <div
            className="brand-dot-grid pointer-events-none absolute inset-0 opacity-40"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none -right-24 -top-24 absolute h-72 w-72 rounded-full bg-gold-400/15 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none -bottom-24 left-1/4 absolute h-64 w-64 rounded-full bg-navy-400/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
              <div className="max-w-2xl flex-1">
                <div className="inline-flex items-center gap-2 rounded-full border border-gold-300/35 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-gold-200 backdrop-blur-sm">
                  <Sparkles className="h-3.5 w-3.5 text-gold-300" />
                  <span>{BRAND.name} • Official Opportunities Hub</span>
                </div>

                <h1 className="mt-3.5 font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                  Turning{' '}
                  <span className="bg-gradient-to-r from-gold-200 via-gold-300 to-gold-400 bg-clip-text text-transparent">
                    dreams into degrees,
                  </span>{' '}
                  not dangerous journeys.
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-200/90 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    Verified listings
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Globe2 className="h-4 w-4 text-gold-300" />
                    Global pathways
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Send className="h-3.5 w-3.5 text-sky-300" />
                    Daily Telegram alerts
                  </span>
                </div>

                {/* Live Search Bar */}
                <div className="relative mt-5 max-w-xl">
                  <label htmlFor="opportunity-search" className="sr-only">
                    Search opportunities by title, country, or description
                  </label>
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 sm:h-[18px] sm:w-[18px]" />
                  <input
                    id="opportunity-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search scholarships by title, country, or keyword…"
                    className="w-full rounded-2xl border border-white/25 bg-white/95 py-3 pl-11 pr-10 text-sm font-medium text-slate-900 placeholder-slate-400 shadow-lg backdrop-blur-sm transition-all focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gold-400/25 sm:py-3.5 sm:text-[15px]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Floating Brand Crest Flourish (Desktop) */}
              <div className="relative hidden shrink-0 md:flex md:items-center md:justify-center">
                <div
                  className="absolute h-44 w-44 rounded-full border border-dashed border-gold-300/35"
                  aria-hidden="true"
                />
                <div
                  className="absolute h-36 w-36 rounded-full bg-gold-400/15 blur-xl"
                  aria-hidden="true"
                />
                <div className="relative h-32 w-32 overflow-hidden rounded-full border-2 border-gold-400/90 bg-navy-950 shadow-2xl ring-8 ring-white/5">
                  <img
                    src={BRAND.logoPath}
                    alt={`${BRAND.name} emblem`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Unified Sticky Navigation & Filter Bar */}
        <section
          aria-label="Filter opportunities"
          className="sticky top-[75px] z-20 border-b border-slate-200/80 bg-white/95 shadow-[0_6px_20px_-14px_rgba(6,37,71,0.18)] backdrop-blur-xl"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Row 1: Category Tabs */}
            <nav
              aria-label="Filter opportunities by category"
              className="no-scrollbar flex items-center gap-2 overflow-x-auto whitespace-nowrap border-b border-slate-100 py-3 sm:gap-2.5"
            >
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-1 sm:px-5 sm:text-sm ${
                      active
                        ? 'bg-navy-900 text-white shadow-md ring-2 ring-gold-400/60'
                        : 'border border-slate-200/90 bg-slate-50/90 text-slate-700 hover:border-navy-200 hover:bg-navy-50 hover:text-navy-900'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </nav>

            {/* Row 2: Horizontal Level & Funding Filters directly beneath Category Tabs */}
            <div className="flex flex-col gap-2.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  aria-label="Filter by education level"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-navy-300 focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100 sm:w-auto sm:px-3.5 sm:text-sm"
                >
                  {EDUCATION_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level === 'All' ? 'Level: All Levels' : `Level: ${level}`}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedFunding}
                  onChange={(e) => setSelectedFunding(e.target.value)}
                  aria-label="Filter by funding type"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-navy-300 focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100 sm:w-auto sm:px-3.5 sm:text-sm"
                >
                  {FUNDING_TYPES.map((funding) => (
                    <option key={funding} value={funding}>
                      {funding === 'All' ? 'Funding: All Types' : `Funding: ${funding}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                {!loading && !error && isSupabaseConfigured && (
                  <p className="text-xs font-medium text-slate-500 sm:text-sm">
                    Showing{' '}
                    <span className="font-bold text-navy-900">
                      {filteredOpportunities.length}
                    </span>{' '}
                    open {filteredOpportunities.length === 1 ? 'opportunity' : 'opportunities'}
                  </p>
                )}

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-800 shadow-sm transition-colors hover:border-navy-300 hover:bg-navy-50"
                  >
                    <X className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Opportunities Listing Grid */}
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-7 sm:px-6 lg:px-8">
          {/* Missing Env State */}
          {!isSupabaseConfigured ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-amber-50/80 p-8 text-center">
              <AlertCircle className="mx-auto h-10 w-10 text-amber-600" />
              <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
                Supabase Connection Required
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                Add your <code className="rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-navy-900">VITE_SUPABASE_URL</code> and{' '}
                <code className="rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-navy-900">VITE_SUPABASE_ANON_KEY</code>{' '}
                values to your <code className="rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-navy-900">.env</code> file
                (see <code className="rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-navy-900">.env.example</code>) and restart the server.
              </p>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          ) : error ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-card">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
                Couldn’t Load Opportunities
              </h2>
              <p className="mt-2 text-sm text-slate-600">{error}</p>
              <button
                type="button"
                onClick={fetchOpportunities}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
            </div>
          ) : filteredOpportunities.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-card">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-navy-50 text-navy-700">
                <Search className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
                {hasActiveFilters
                  ? 'No matching opportunities found'
                  : 'No open opportunities right now'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {hasActiveFilters
                  ? 'Try adjusting your search keywords or clearing a filter to see more open listings.'
                  : 'New scholarships and programs are posted regularly. Join our Telegram channel to get instant alerts!'}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
                  >
                    <X className="h-4 w-4" />
                    Clear All Filters
                  </button>
                ) : (
                  <a
                    href={BRAND.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('join_telegram_click', { location: 'home_empty' })
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
                  >
                    <Send className="h-4 w-4 text-gold-300" />
                    Join Telegram Channel
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredOpportunities.map((opportunity) => (
                <div key={opportunity.id} className="animate-fadeIn">
                  <OpportunityCard opportunity={opportunity} />
                </div>
              ))}
            </div>
          )}

          {/* Community Telegram CTA Banner */}
          <div className="mission-banner mt-14 overflow-hidden rounded-3xl border border-gold-400/35 p-7 text-white shadow-soft sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <span className="inline-flex items-center rounded-full bg-gold-400/15 px-3 py-1 text-xs font-semibold text-gold-300">
                  Daily Alerts & Community
                </span>
                <h2 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  Never miss a scholarship deadline.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Join thousands of students on our Telegram channel for verified updates,
                  application tips, and direct guidance.
                </p>
              </div>
              <a
                href={BRAND.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('join_telegram_click', { location: 'home_banner' })
                }
                className="inline-flex shrink-0 items-center gap-2.5 rounded-full bg-gold-400 px-6 py-3.5 text-sm font-bold text-navy-950 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold-300"
              >
                <Send className="h-4 w-4" />
                Join @NoLibyaScholarship
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

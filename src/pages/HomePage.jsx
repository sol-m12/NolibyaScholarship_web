import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  RefreshCw,
  Search,
  Send,
  SlidersHorizontal,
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

      {/* Sticky Category Filter Bar — immediately below navbar */}
      <nav
        aria-label="Filter opportunities by category"
        className="sticky top-[72px] z-20 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-md"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto whitespace-nowrap py-3 sm:justify-center sm:gap-2.5">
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
                      ? 'bg-navy-900 text-white shadow-sm ring-2 ring-gold-400/60'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-navy-200 hover:bg-navy-50 hover:text-navy-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="hero-pattern relative overflow-hidden pb-14 pt-10 text-white sm:pb-16 sm:pt-12">
          <div className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-gold-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-navy-400/15 blur-3xl" />

          <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-gold-200 backdrop-blur-sm sm:text-sm">
              <Sparkles className="h-3.5 w-3.5 text-gold-300" />
              <span>{BRAND.motto}</span>
            </div>

            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Discover Verified{' '}
              <span className="text-gold-300">Global Opportunities</span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Curated scholarships, internships, fellowships, and competitions to help
              students build safe, bright academic futures worldwide.
            </p>

            {/* Live Search Bar */}
            <div className="mx-auto mt-8 max-w-2xl">
              <label htmlFor="opportunity-search" className="sr-only">
                Search opportunities by title, country, or description
              </label>
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400" />
                <input
                  id="opportunity-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, country, university, or keyword…"
                  className="w-full rounded-2xl border-2 border-white/20 bg-white py-4 pl-12 pr-11 text-sm font-medium text-slate-900 placeholder-slate-400 shadow-xl transition-all focus:border-gold-400 focus:outline-none focus:ring-4 focus:ring-gold-400/20 sm:text-base"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Secondary Filter Bar (Level & Funding) */}
        <section className="relative z-10 mx-auto -mt-7 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-soft sm:px-5 sm:py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <SlidersHorizontal className="h-3.5 w-3.5 text-navy-600" />
                <span>Refine results</span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:flex sm:items-center sm:gap-3">
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  aria-label="Filter by education level"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-navy-300 focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100"
                >
                  {EDUCATION_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level === 'All' ? 'Level: All Levels' : level}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedFunding}
                  onChange={(e) => setSelectedFunding(e.target.value)}
                  aria-label="Filter by funding type"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-navy-300 focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100"
                >
                  {FUNDING_TYPES.map((funding) => (
                    <option key={funding} value={funding}>
                      {funding === 'All' ? 'Funding: All Types' : funding}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Opportunities Listing Grid */}
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
          {/* Results Header */}
          {!loading && !error && isSupabaseConfigured && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-slate-600">
                Showing{' '}
                <span className="font-bold text-navy-900">
                  {filteredOpportunities.length}
                </span>{' '}
                open {filteredOpportunities.length === 1 ? 'opportunity' : 'opportunities'}
                {hasActiveFilters && ' matching your filters'}
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-800 shadow-sm transition-colors hover:border-navy-300 hover:bg-navy-50"
                >
                  <X className="h-3.5 w-3.5" />
                  Reset filters
                </button>
              )}
            </div>
          )}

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
          <div className="mt-14 overflow-hidden rounded-3xl border border-gold-300/40 bg-navy-900 p-7 text-white shadow-soft sm:p-10">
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

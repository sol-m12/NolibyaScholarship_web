import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  GraduationCap,
  MapPin,
  Send,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  CategoryBadge,
  DeadlineBadge,
  FundingBadge,
  LevelBadge,
} from '../components/Badge';
import { BRAND, OPPORTUNITY_COLUMNS, SUPABASE_TABLE } from '../lib/constants';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { trackEvent } from '../lib/analytics';
import {
  getDeadlineInfo,
  getTelegramShareUrl,
  isValidHttpUrl,
} from '../utils/formatters';

export default function OpportunityDetailPage() {
  const { id } = useParams();
  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function fetchDetail() {
      if (!isSupabaseConfigured || !supabase) {
        if (isMounted) setLoading(false);
        return;
      }

      setLoading(true);
      setError('');
      setImageError(false);

      try {
        const { data, error: queryError } = await supabase
          .from(SUPABASE_TABLE)
          .select(OPPORTUNITY_COLUMNS)
          .eq('id', id)
          .single();

        if (queryError) throw queryError;
        if (isMounted) setOpportunity(data);
      } catch (err) {
        if (isMounted) {
          setError(
            err?.code === 'PGRST116'
              ? 'This opportunity could not be found or may have been removed.'
              : err?.message || 'Unable to load opportunity details.'
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchDetail();
    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (opportunity?.title) {
      document.title = `${opportunity.title} — ${BRAND.name}`;
      trackEvent('view_opportunity', {
        opportunity_id: opportunity.id,
        category: opportunity.category || undefined,
        funding_type: opportunity.funding_type || undefined,
        level: opportunity.level || undefined,
      });
    }
    return () => {
      document.title = `${BRAND.name} — ${BRAND.motto}`;
    };
  }, [opportunity]);

  const handleCopyLink = async () => {
    const shareUrl = window.location.href;
    trackEvent('copy_opportunity_link', {
      opportunity_id: opportunity?.id,
      title: opportunity?.title,
    });
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for older clipboard environments
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const deadline = opportunity ? getDeadlineInfo(opportunity.deadline) : null;
  const hasValidApplyUrl = opportunity ? isValidHttpUrl(opportunity.apply_url) : false;
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-navy-800 shadow-sm transition-all hover:border-navy-300 hover:bg-navy-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Opportunities
        </Link>

        {!isSupabaseConfigured ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-amber-600" />
            <h1 className="mt-4 font-display text-xl font-bold text-navy-900">
              Supabase Connection Required
            </h1>
            <p className="mt-2 text-sm text-slate-700">
              Please configure your <code className="rounded bg-white px-1.5 py-0.5 font-semibold">.env</code> variables to load opportunity details.
            </p>
          </div>
        ) : loading ? (
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
            <div className="aspect-[16/8] w-full skeleton-shimmer" />
            <div className="p-6 sm:p-10">
              <div className="flex gap-2">
                <div className="h-6 w-24 rounded-full skeleton-shimmer" />
                <div className="h-6 w-28 rounded-full skeleton-shimmer" />
              </div>
              <div className="mt-5 h-9 w-3/4 rounded-lg skeleton-shimmer" />
              <div className="mt-3 h-5 w-1/2 rounded-md skeleton-shimmer" />
              <div className="mt-8 space-y-3">
                <div className="h-4 w-full rounded skeleton-shimmer" />
                <div className="h-4 w-11/12 rounded skeleton-shimmer" />
                <div className="h-4 w-4/5 rounded skeleton-shimmer" />
                <div className="h-4 w-5/6 rounded skeleton-shimmer" />
              </div>
            </div>
          </div>
        ) : error || !opportunity ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-navy-900">
              Opportunity Not Found
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              {error || 'This listing may have been removed or the link is incorrect.'}
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Browse Open Opportunities
            </Link>
          </div>
        ) : (
          <div className="animate-fadeIn grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Main Content */}
            <article className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-card lg:col-span-2">
              {/* Banner Image */}
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-navy-900">
                {opportunity.image_url && !imageError ? (
                  <img
                    src={opportunity.image_url}
                    alt={opportunity.title}
                    onError={() => setImageError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="hero-pattern flex h-full w-full flex-col items-center justify-center p-6 text-center">
                    <img
                      src={BRAND.logoPath}
                      alt={BRAND.name}
                      className="h-20 w-20 rounded-full border-2 border-gold-400 object-cover shadow-lg"
                    />
                    <span className="mt-3 font-display text-sm font-bold uppercase tracking-widest text-gold-200">
                      {BRAND.name}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-6 sm:p-8">
                {/* Expired Banner */}
                {deadline.isExpired && (
                  <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                    <div>
                      <p className="font-display text-sm font-bold">
                        Applications Closed
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-red-700 sm:text-sm">
                        The deadline for this opportunity passed on{' '}
                        <strong>{deadline.label}</strong>. Browse our homepage or join
                        Telegram for newly opened scholarships.
                      </p>
                    </div>
                  </div>
                )}

                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryBadge value={opportunity.category} />
                  <FundingBadge value={opportunity.funding_type} />
                  <LevelBadge value={opportunity.level} />
                  {deadline.hasDeadline && (
                    <DeadlineBadge
                      status={deadline.status}
                      label={deadline.isExpired ? 'Expired' : deadline.relativeLabel}
                    />
                  )}
                </div>

                {/* Title */}
                <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight text-navy-900 sm:text-3xl">
                  {opportunity.title}
                </h1>

                {/* Meta Row */}
                <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-3">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Country / University
                      </p>
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {opportunity.country || 'Not specified'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-navy-600" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Education Level
                      </p>
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {opportunity.level || 'Any Level'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Calendar
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        deadline.isExpired
                          ? 'text-red-600'
                          : deadline.isClosingSoon
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Deadline
                      </p>
                      <p
                        className={`truncate text-sm font-semibold ${
                          deadline.isExpired
                            ? 'text-red-700'
                            : deadline.isClosingSoon
                            ? 'text-amber-700'
                            : 'text-navy-900'
                        }`}
                      >
                        {deadline.label}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Full Description */}
                <div className="mt-7">
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    About This Opportunity
                  </h2>
                  <div className="mt-3 whitespace-pre-line break-words text-[15px] leading-relaxed text-slate-700">
                    {opportunity.description || 'No additional details provided.'}
                  </div>
                </div>
              </div>
            </article>

            {/* Sticky Action Sidebar */}
            <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Ready to apply?
                </p>

                {deadline.hasDeadline && !deadline.isExpired && (
                  <div
                    className={`mt-3 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                      deadline.status === 'urgent'
                        ? 'border-rose-200 bg-rose-50 text-rose-700'
                        : deadline.status === 'soon'
                        ? 'border-amber-200 bg-amber-50 text-amber-800'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    <Clock className="h-4 w-4 shrink-0" />
                    <span>
                      Deadline: {deadline.label} ({deadline.relativeLabel})
                    </span>
                  </div>
                )}

                {hasValidApplyUrl ? (
                  deadline.isExpired ? (
                    <a
                      href={opportunity.apply_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-5 py-3.5 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-200"
                    >
                      View Official Page (Closed)
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : (
                    <a
                      href={opportunity.apply_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent('apply_click', {
                          opportunity_id: opportunity.id,
                          title: opportunity.title,
                          category: opportunity.category || undefined,
                        })
                      }
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-navy-800 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
                    >
                      Apply Now
                      <ExternalLink className="h-4 w-4 text-gold-300" />
                    </a>
                  )
                ) : (
                  <button
                    type="button"
                    disabled
                    className="mt-4 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-100 px-5 py-3.5 text-sm font-semibold text-slate-400"
                  >
                    Application Link Unavailable
                  </button>
                )}

                <p className="mt-3 text-center text-[11px] text-slate-400">
                  Opens the official external application portal in a new tab.
                </p>

                <hr className="my-5 border-slate-100" />

                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Share this opportunity
                </p>

                <div className="space-y-2.5">
                  <a
                    href={getTelegramShareUrl(shareUrl, opportunity.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('share_telegram', {
                        opportunity_id: opportunity.id,
                        title: opportunity.title,
                      })
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#229ED9]/30 bg-[#229ED9]/10 px-4 py-2.5 text-sm font-semibold text-[#1676A5] transition-colors hover:bg-[#229ED9] hover:text-white"
                  >
                    <Send className="h-4 w-4" />
                    Share on Telegram
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                      copied
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-navy-200 hover:bg-slate-50'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" />
                        Link Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copy Link
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Telegram Community Card */}
              <div className="rounded-3xl border border-gold-300/40 bg-navy-900 p-5 text-white shadow-card">
                <div className="flex items-center gap-3">
                  <img
                    src={BRAND.logoPath}
                    alt={BRAND.name}
                    className="h-10 w-10 rounded-full border border-gold-400 object-cover"
                  />
                  <div>
                    <p className="font-display text-sm font-bold text-white">
                      {BRAND.name}
                    </p>
                    <p className="text-[11px] text-gold-200">Official Channel</p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  Get verified scholarship alerts directly on your phone as soon as they drop.
                </p>
                <a
                  href={BRAND.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('join_telegram_click', { location: 'detail_sidebar' })
                  }
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold-400 px-4 py-2.5 text-xs font-bold text-navy-950 transition-colors hover:bg-gold-300"
                >
                  <Send className="h-3.5 w-3.5" />
                  Join Telegram Channel
                </a>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

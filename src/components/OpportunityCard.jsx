import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, GraduationCap, MapPin } from 'lucide-react';
import { BRAND } from '../lib/constants';
import { getDeadlineInfo } from '../utils/formatters';
import { FundingBadge } from './Badge';

export default function OpportunityCard({ opportunity }) {
  const [imageError, setImageError] = useState(false);
  const deadline = getDeadlineInfo(opportunity.deadline);
  const showImage = Boolean(opportunity.image_url) && !imageError;

  const deadlineTextClass =
    deadline.status === 'expired'
      ? 'text-red-700 font-semibold'
      : deadline.status === 'urgent'
      ? 'text-rose-600 font-semibold'
      : deadline.status === 'soon'
      ? 'text-amber-700 font-semibold'
      : 'text-slate-600 font-medium';

  return (
    <Link
      to={`/opportunity/${opportunity.id}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_-4px_rgba(6,37,71,0.08)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-navy-200/90 hover:shadow-[0_22px_40px_-14px_rgba(6,37,71,0.2)] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
    >
      {/* Subtle Hover Accent Bar */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-navy-900 via-gold-400 to-navy-600 transition-transform duration-300 ease-out group-hover:scale-x-100"
        aria-hidden="true"
      />

      {/* Banner Image */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-navy-900">
        {showImage ? (
          <>
            <img
              src={opportunity.image_url}
              alt={opportunity.title}
              loading="lazy"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/55 via-navy-950/10 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-65"
              aria-hidden="true"
            />
          </>
        ) : (
          <div className="mission-banner flex h-full w-full flex-col items-center justify-center p-4 text-center">
            <img
              src={BRAND.logoPath}
              alt={BRAND.name}
              className="h-14 w-14 rounded-full border-2 border-gold-400/90 object-cover shadow-lg transition-transform duration-300 group-hover:scale-105"
            />
            <span className="mt-2 font-display text-[11px] font-bold uppercase tracking-widest text-gold-200/90">
              {opportunity.category || 'Opportunity'}
            </span>
          </div>
        )}

        {/* Top-left Category Glass Pill */}
        {opportunity.category && (
          <div className="absolute left-3 top-3">
            <span className="inline-flex items-center rounded-full border border-white/25 bg-navy-950/70 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white shadow-sm backdrop-blur-md">
              {opportunity.category}
            </span>
          </div>
        )}

        {/* Top-right Urgency / Status Pill */}
        {deadline.isClosingSoon && !deadline.isExpired && (
          <div className="absolute right-3 top-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-md backdrop-blur-sm ${
                deadline.status === 'urgent'
                  ? 'bg-rose-600/95 text-white'
                  : 'bg-amber-500/95 text-white'
              }`}
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
              {deadline.relativeLabel}
            </span>
          </div>
        )}

        {deadline.isExpired && (
          <div className="absolute right-3 top-3">
            <span className="inline-flex items-center rounded-full bg-red-700/95 px-2.5 py-1 text-[11px] font-bold text-white shadow-md">
              Closed
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <FundingBadge value={opportunity.funding_type} />
        </div>

        <h3 className="font-display text-[17px] font-bold leading-snug tracking-tight text-navy-900 line-clamp-2 transition-colors duration-200 group-hover:text-navy-600">
          {opportunity.title}
        </h3>

        <div className="mt-4 space-y-2.5 text-sm text-slate-600">
          {opportunity.country && (
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gold-50 text-gold-600 ring-1 ring-gold-200/70">
                <MapPin className="h-3.5 w-3.5" />
              </span>
              <span className="truncate font-medium text-slate-700">
                {opportunity.country}
              </span>
            </div>
          )}
          {opportunity.level && (
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-700 ring-1 ring-navy-100">
                <GraduationCap className="h-3.5 w-3.5" />
              </span>
              <span className="truncate font-medium text-slate-700">
                {opportunity.level}
              </span>
            </div>
          )}
        </div>

        {/* Footer Meta */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs sm:text-[13px]">
          <div className={`flex min-w-0 items-center gap-1.5 ${deadlineTextClass}`}>
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {deadline.hasDeadline ? deadline.label : deadline.shortLabel}
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-navy-50 px-2.5 py-1 text-xs font-bold text-navy-800 transition-all duration-200 group-hover:bg-navy-900 group-hover:text-white">
            Explore
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

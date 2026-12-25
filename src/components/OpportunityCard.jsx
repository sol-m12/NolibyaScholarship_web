import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, GraduationCap, MapPin } from 'lucide-react';
import { BRAND } from '../lib/constants';
import { getDeadlineInfo } from '../utils/formatters';
import { CategoryBadge, FundingBadge } from './Badge';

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
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-navy-200 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
    >
      {/* Banner Image */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-navy-900">
        {showImage ? (
          <img
            src={opportunity.image_url}
            alt={opportunity.title}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="hero-pattern flex h-full w-full flex-col items-center justify-center p-4 text-center">
            <img
              src={BRAND.logoPath}
              alt={BRAND.name}
              className="h-14 w-14 rounded-full border-2 border-gold-400/80 object-cover shadow-md"
            />
            <span className="mt-2 font-display text-xs font-bold uppercase tracking-wider text-gold-200/90">
              {opportunity.category || 'Opportunity'}
            </span>
          </div>
        )}

        {/* Urgency Pill Overlay */}
        {deadline.isClosingSoon && !deadline.isExpired && (
          <div className="absolute right-3 top-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm backdrop-blur-sm ${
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
            <span className="inline-flex items-center rounded-full bg-red-700/95 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              Closed
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <CategoryBadge value={opportunity.category} />
          <FundingBadge value={opportunity.funding_type} />
        </div>

        <h3 className="font-display text-[17px] font-bold leading-snug text-navy-900 line-clamp-2 transition-colors group-hover:text-navy-600">
          {opportunity.title}
        </h3>

        <div className="mt-3.5 space-y-2 text-sm text-slate-600">
          {opportunity.country && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-gold-500" />
              <span className="truncate">{opportunity.country}</span>
            </div>
          )}
          {opportunity.level && (
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 shrink-0 text-navy-500" />
              <span className="truncate">{opportunity.level}</span>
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
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-navy-800 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-gold-600">
            Details
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

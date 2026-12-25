import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import { BRAND } from '../lib/constants';
import { trackEvent } from '../lib/analytics';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 shadow-[0_4px_24px_-10px_rgba(6,37,71,0.12)]">
      {/* Subtle Brand Gradient Accent Ribbon */}
      <div
        className="h-[3px] w-full bg-gradient-to-r from-navy-900 via-gold-400 to-navy-700"
        aria-hidden="true"
      />

      <div className="header-surface relative overflow-hidden border-b border-slate-200/80 backdrop-blur-xl">
        {/* Abstract Ambient Visual Flourishes */}
        <div
          className="pointer-events-none absolute -left-16 -top-12 h-36 w-56 rounded-full bg-navy-200/35 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-12 -top-10 h-32 w-52 rounded-full bg-gold-200/35 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="group flex min-w-0 items-center gap-3.5 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
          >
            {/* Prominent Branded Logo Crest */}
            <div className="relative shrink-0">
              <div
                className="absolute -inset-1 rounded-full bg-gradient-to-tr from-gold-400/50 via-gold-200/20 to-navy-500/40 opacity-75 blur-[3px] transition-opacity duration-300 group-hover:opacity-100"
                aria-hidden="true"
              />
              <div className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-gold-400 bg-navy-900 shadow-md ring-2 ring-white transition-transform duration-300 group-hover:scale-105">
                <img
                  src={BRAND.logoPath}
                  alt={`${BRAND.name} logo`}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="block truncate font-display text-lg font-extrabold tracking-tight text-navy-900 sm:text-[21px]">
                  {BRAND.name}
                </span>
                <span className="hidden rounded-full border border-gold-300/80 bg-gold-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-700 sm:inline-block">
                  Portal
                </span>
              </div>
              <span className="hidden truncate text-[11.5px] font-medium text-slate-500 md:block">
                {BRAND.motto}
              </span>
            </div>
          </Link>

          <nav className="flex shrink-0 items-center gap-2.5 sm:gap-4">
            <Link
              to="/"
              className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-navy-800 transition-colors hover:bg-navy-50 hover:text-navy-900 sm:inline-flex"
            >
              Opportunities
            </Link>

            <a
              href={BRAND.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('join_telegram_click', { location: 'navbar' })}
              className="group/btn inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-navy-900 to-navy-800 px-4 py-2.5 text-sm font-semibold text-white shadow-md ring-1 ring-navy-900/10 transition-all duration-200 hover:-translate-y-0.5 hover:from-navy-800 hover:to-navy-700 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 sm:px-5"
            >
              <Send className="h-4 w-4 text-gold-300 transition-transform duration-200 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
              <span className="hidden sm:inline">Join Telegram</span>
              <span className="sm:hidden">Telegram</span>
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}

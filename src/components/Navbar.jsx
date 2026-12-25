import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import { BRAND } from '../lib/constants';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex min-w-0 items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 rounded-xl"
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-gold-400/80 bg-navy-900 shadow-sm transition-transform duration-200 group-hover:scale-105">
            <img
              src={BRAND.logoPath}
              alt={`${BRAND.name} logo`}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <span className="block truncate font-display text-lg font-extrabold tracking-tight text-navy-900 sm:text-xl">
              {BRAND.name}
            </span>
            <span className="hidden truncate text-[11px] font-medium text-slate-500 md:block">
              {BRAND.motto}
            </span>
          </div>
        </Link>

        <nav className="flex shrink-0 items-center gap-3">
          <a
            href={BRAND.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-navy-800 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
          >
            <Send className="h-4 w-4 text-gold-300" />
            <span className="hidden sm:inline">Join Telegram</span>
            <span className="sm:hidden">Telegram</span>
          </a>
        </nav>
      </div>
    </header>
  );
}

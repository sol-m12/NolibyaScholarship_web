import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import { BRAND } from '../lib/constants';
import { trackEvent } from '../lib/analytics';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t-2 border-gold-400/70 bg-navy-900 text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-gold-400/80 bg-navy-950 shadow-sm">
              <img
                src={BRAND.logoPath}
                alt={`${BRAND.name} logo`}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <p className="font-display text-lg font-bold tracking-tight text-white">
                {BRAND.name}
              </p>
              <p className="text-sm text-gold-200/90">{BRAND.motto}</p>
            </div>
          </div>

          <a
            href={BRAND.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('join_telegram_click', { location: 'footer' })}
            className="inline-flex items-center gap-2 rounded-full border border-gold-400/60 bg-gold-400/10 px-5 py-2.5 text-sm font-semibold text-gold-200 transition-all duration-200 hover:bg-gold-400 hover:text-navy-950"
          >
            <Send className="h-4 w-4" />
            Join Our Telegram Channel
          </a>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {year} {BRAND.name}. Empowering students with safe, verified educational pathways.
          </p>
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="transition-colors hover:text-gold-300"
            >
              Opportunities
            </Link>
            <span className="text-white/20" aria-hidden="true">•</span>
            <Link
              to="/admin-login"
              className="text-slate-500 transition-colors hover:text-slate-300"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

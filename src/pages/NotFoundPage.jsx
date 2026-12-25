import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-900 text-gold-300 shadow-lg">
            <Compass className="h-8 w-8" />
          </div>
          <p className="mt-6 font-display text-sm font-bold uppercase tracking-widest text-gold-600">
            Error 404
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-navy-900">
            Page Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            The page you’re looking for doesn’t exist or may have moved. Head back to
            browse the latest open scholarships and opportunities.
          </p>
          <Link
            to="/"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-navy-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Opportunities
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

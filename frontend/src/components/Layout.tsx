import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const LANGUAGES = [
  { code: 'ms', label: 'BM' },
  { code: 'en', label: 'EN' },
  { code: 'id', label: 'ID' },
  { code: 'th', label: 'TH' },
] as const;

const NAV_ITEMS = [
  { to: '/', labelKey: 'nav.map' },
  { to: '/dashboard', labelKey: 'nav.dashboard' },
  { to: '/fish-dictionary', labelKey: 'nav.fishDictionary' },
  { to: '/competitions', labelKey: 'nav.competitions' },
  { to: '/add-spot', labelKey: 'nav.addSpot' },
  { to: '/about', labelKey: 'nav.about' },
] as const;

export default function Layout({ children }: LayoutProps) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-4">
          <Link to="/" className="flex-shrink-0 min-w-0" onClick={() => setMobileMenuOpen(false)}>
            <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-accent-blue to-accent-cyan bg-clip-text text-transparent">
              {t('app.name')}
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-1 flex-wrap justify-end">
            {NAV_ITEMS.map(({ to, labelKey }) => (
              <Link
                key={to}
                to={to}
                className={`px-3 py-2 rounded-full text-sm font-medium transition whitespace-nowrap ${
                  location.pathname === to ? 'bg-accent-blue/30 text-accent-light' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {t(labelKey)}
              </Link>
            ))}
            <div className="flex gap-1 ml-1">
              {LANGUAGES.map(({ code, label }) => (
                <button
                  key={code}
                  onClick={() => i18n.changeLanguage(code)}
                  className={`px-2.5 py-1.5 rounded-full text-xs font-medium transition ${
                    i18n.language === code ? 'bg-accent-blue/30 text-accent-light' : 'text-slate-500 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </nav>
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="md:hidden w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 px-4 py-3 flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, labelKey }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-3 rounded-xl text-sm font-medium ${
                  location.pathname === to ? 'bg-accent-blue/30 text-accent-light' : 'text-slate-400'
                }`}
              >
                {t(labelKey)}
              </Link>
            ))}
            <div className="flex gap-2 pt-2 mt-2 border-t border-white/10">
              {LANGUAGES.map(({ code, label }) => (
                <button
                  key={code}
                  onClick={() => i18n.changeLanguage(code)}
                  className={`px-3 py-2 rounded-full text-xs ${i18n.language === code ? 'bg-accent-blue/30 text-accent-light' : 'text-slate-500'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>
      <main className="flex-1 pt-20 sm:pt-24 min-h-0">{children}</main>
    </div>
  );
}

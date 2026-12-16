import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShieldCheck, Menu, X, PhoneCall, Globe } from 'lucide-react';
import { useCyberSafe } from '../context/CyberSafeContext';
import { UI_LABELS } from '../data/educationalContent';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Learn' },
  { to: '/phishing', label: 'Phishing Awareness' },
  { to: '/digital-arrest', label: 'Digital Arrest' },
  { to: '/app-safety', label: 'App Safety' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/reporting', label: 'Reporting' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { language, toggleLanguage } = useCyberSafe();
  const labels = UI_LABELS[language] || UI_LABELS.en;

  return (
    <header className="sticky top-0 z-40 bg-[#0B1220]/95 backdrop-blur border-b border-slate-800 text-white">
      <div className="bg-[#111C35] border-b border-slate-800/80 text-xs text-slate-200 py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-3.5 h-3.5 text-[#22D3EE]" aria-hidden="true" />
            <span>{labels.emergencyBanner}</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/assessment" className="text-[#22D3EE] hover:underline font-medium">
              Pre/Post Assessment
            </Link>
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              aria-label="Toggle English or Kannada labels"
            >
              <Globe className="w-3 h-3" aria-hidden="true" />
              {language === 'en' ? 'ಕನ್ನಡ / EN' : 'EN / ಕನ್ನಡ'}
            </button>
          </div>
        </div>
      </div>

      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="p-2 rounded-xl bg-[#2563EB] text-white shadow-sm group-hover:bg-[#3B82F6] transition-colors">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="font-heading font-bold text-lg tracking-tight text-white">
                Cyber<span className="text-[#22D3EE]">Safe</span>
              </span>
              <span className="hidden xl:block text-[11px] text-slate-400 leading-none">
                Think Before You Click
              </span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#2563EB]/20 text-[#22D3EE]'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-2.5">
            <Link
              to="/safety-tips"
              className="text-sm font-medium text-slate-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              Safety Tips
            </Link>
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-white text-sm font-semibold shadow-sm transition-colors"
            >
              Get Started
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden pb-4 pt-2 border-t border-slate-800 space-y-1">
            {[
              ...NAV_ITEMS,
              { to: '/assessment', label: 'Pre/Post Assessment' },
              { to: '/safety-tips', label: 'Cyber Safety Tips' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-[#2563EB]/25 text-[#22D3EE]'
                      : 'text-slate-200 hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2">
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

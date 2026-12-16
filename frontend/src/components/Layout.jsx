import React from 'react';
import { NavLink } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { Sidebar } from './Sidebar';

const MOBILE_MODULE_TABS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/phishing', label: 'Phishing' },
  { to: '/digital-arrest', label: 'Digital Arrest' },
  { to: '/app-safety', label: 'App Safety' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/assessment', label: 'Pre/Post Test' },
  { to: '/safety-tips', label: 'Safety Tips' },
  { to: '/reporting', label: 'Reporting' },
];

export function Layout({ children, showSidebar = false }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#2563EB] focus:text-white focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1" tabIndex={-1}>
        {showSidebar ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {/* Tablet & Mobile Module Switcher */}
            <nav
              aria-label="Mobile learning modules navigation"
              className="lg:hidden mb-5 -mx-1 px-1 overflow-x-auto"
            >
              <div className="flex items-center gap-2 pb-1 min-w-max">
                {MOBILE_MODULE_TABS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                        isActive
                          ? 'bg-[#2563EB] text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-[#0F172A] hover:bg-slate-100'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </nav>

            <div className="flex gap-8 items-start">
              <Sidebar />
              <div className="flex-1 min-w-0">{children}</div>
            </div>
          </div>
        ) : (
          children
        )}
      </main>

      <Footer />
    </div>
  );
}

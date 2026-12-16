import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  MailWarning,
  ShieldAlert,
  Smartphone,
  HelpCircle,
  ClipboardCheck,
  Lightbulb,
  LifeBuoy,
} from 'lucide-react';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/phishing', label: 'Phishing Simulator', icon: MailWarning },
  { to: '/digital-arrest', label: 'Digital Arrest', icon: ShieldAlert },
  { to: '/app-safety', label: 'App Safety Checker', icon: Smartphone },
  { to: '/quiz', label: 'Cyber Quiz', icon: HelpCircle },
  { to: '/assessment', label: 'Pre / Post Assessment', icon: ClipboardCheck },
  { to: '/safety-tips', label: 'Cyber Safety Tips', icon: Lightbulb },
  { to: '/reporting', label: 'Reporting Centre', icon: LifeBuoy },
];

export function Sidebar() {
  return (
    <aside className="hidden lg:block w-64 shrink-0" aria-label="Learning modules navigation">
      <div className="sticky top-28 bg-white border border-slate-200 rounded-2xl p-3 shadow-sm">
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Learning Workspace
        </p>
        <nav className="space-y-1 mt-1">
          {LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-[#0F172A] hover:bg-slate-100'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

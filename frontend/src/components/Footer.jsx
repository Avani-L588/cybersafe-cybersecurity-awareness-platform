import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ExternalLink, PhoneCall } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#0B1220] text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#2563EB] text-white">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="font-heading font-bold text-lg text-white">
                Cyber<span className="text-[#22D3EE]">Safe</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-slate-400 leading-relaxed">
              Think Before You Click. Stay Protected. An interactive cybersecurity awareness platform
              designed for students, elderly citizens, and everyday internet users.
            </p>
            <p className="mt-3 text-xs text-slate-500">
              VTU CSE Societal Project — Strictly educational; zero personal banking data or OTPs collected.
            </p>
          </div>

          <div>
            <h3 className="font-heading font-semibold text-white text-sm uppercase tracking-wider">
              Awareness Modules
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/phishing" className="hover:text-[#22D3EE] transition-colors">
                  Phishing Simulator & Guide
                </Link>
              </li>
              <li>
                <Link to="/digital-arrest" className="hover:text-[#22D3EE] transition-colors">
                  Digital Arrest Scam Awareness
                </Link>
              </li>
              <li>
                <Link to="/app-safety" className="hover:text-[#22D3EE] transition-colors">
                  Educational App Safety Checker
                </Link>
              </li>
              <li>
                <Link to="/safety-tips" className="hover:text-[#22D3EE] transition-colors">
                  Cyber Safety Tips
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading font-semibold text-white text-sm uppercase tracking-wider">
              Practice & Evaluation
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/dashboard" className="hover:text-[#22D3EE] transition-colors">
                  Learning Dashboard
                </Link>
              </li>
              <li>
                <Link to="/quiz" className="hover:text-[#22D3EE] transition-colors">
                  30-Question Cyber Quiz
                </Link>
              </li>
              <li>
                <Link to="/assessment" className="hover:text-[#22D3EE] transition-colors">
                  Pre-Test & Post-Test Analytics
                </Link>
              </li>
              <li>
                <Link to="/reporting" className="hover:text-[#22D3EE] transition-colors">
                  Cybercrime Reporting Guide
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading font-semibold text-white text-sm uppercase tracking-wider">
              Official Indian Helplines
            </h3>
            <div className="mt-3 space-y-3 text-sm">
              <div className="p-3 rounded-xl bg-[#111C35] border border-slate-800">
                <div className="flex items-center gap-2 text-[#22D3EE] font-semibold">
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                  <span>Helpline: 1930</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  National Financial Cyber Fraud Reporting Helpline
                </p>
              </div>
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#22D3EE] hover:underline font-medium"
              >
                cybercrime.gov.in
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <p className="text-xs text-slate-400">
                CyberSafe does not file reports on your behalf—always use official government portals.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CyberSafe Societal Awareness Initiative.</p>
          <p>Anonymous learning mode enabled • No sensitive credentials stored.</p>
        </div>
      </div>
    </footer>
  );
}

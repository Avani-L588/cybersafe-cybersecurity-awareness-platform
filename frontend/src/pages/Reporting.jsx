import React, { useState } from 'react';
import {
  PhoneCall,
  ExternalLink,
  ShieldAlert,
  FileText,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { REPORTING_INFO } from '../data/educationalContent';
import { useCyberSafe } from '../context/CyberSafeContext';

export function Reporting() {
  const { recordModuleProgress, progress } = useCyberSafe();
  const [marked, setMarked] = useState(false);

  const isCompleted =
    progress?.modules?.find((m) => m.moduleKey === 'reporting')?.status === 'completed';

  const handleMarkReviewed = async () => {
    await recordModuleProgress('reporting', 'completed', 100, { reviewedAt: new Date().toISOString() });
    setMarked(true);
  };

  return (
    <Layout showSidebar>
      <div className="space-y-6">
        {/* Hero */}
        <div className="bg-cyber-hero text-white rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Verified Official Resources (India)
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-heading font-bold">
                Cybercrime Reporting Centre
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
                Know exactly where and how to report financial cyber fraud, phishing scams, or
                digital arrest extortion using official Government of India channels.
              </p>
            </div>
            <Button
              variant={isCompleted ? 'success' : 'cyan'}
              onClick={handleMarkReviewed}
              className="shrink-0"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {isCompleted || marked ? 'Reporting Guide Completed' : 'Mark Guide Reviewed'}
            </Button>
          </div>
        </div>

        {/* Important Clarification Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs sm:text-sm text-[#0F172A] leading-relaxed">
            <strong>Important Notice:</strong> CyberSafe is an educational awareness platform and
            does <strong>not</strong> directly submit cybercrime reports to law enforcement on your
            behalf. Always use the official Government of India helpline and portals linked below.
          </p>
        </div>

        {/* Primary Official Channels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-red-200 bg-gradient-to-br from-red-50/60 via-white to-white">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-red-600 text-white">
                <PhoneCall className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-red-700">
                  Emergency Financial Fraud Helpline
                </p>
                <h2 className="text-2xl sm:text-3xl font-heading font-bold text-[#0F172A]">
                  Dial {REPORTING_INFO.helplineNumber}
                </h2>
              </div>
            </div>
            <p className="mt-4 text-sm text-[#64748B] leading-relaxed">
              Call <strong>1930</strong> immediately after any fraudulent UPI, net banking, or card
              transaction. Reporting within the first 1–2 hours helps authorities alert banks to
              freeze suspicious transfers before funds are withdrawn.
            </p>
            <div className="mt-5">
              <a
                href="tel:1930"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
              >
                <PhoneCall className="w-4 h-4" aria-hidden="true" />
                Call 1930 (Mobile Devices)
              </a>
            </div>
          </Card>

          <Card className="border-blue-200 bg-gradient-to-br from-blue-50/70 via-white to-white">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#2563EB] text-white">
                <ShieldAlert className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  National Cyber Crime Reporting Portal
                </p>
                <h2 className="text-xl sm:text-2xl font-heading font-bold text-[#0F172A]">
                  cybercrime.gov.in
                </h2>
              </div>
            </div>
            <p className="mt-4 text-sm text-[#64748B] leading-relaxed">
              Official portal operated by the Ministry of Home Affairs (MHA) / I4C to report
              financial cyber frauds, online harassment, fake job scams, and digital arrest
              extortion attempts.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={REPORTING_INFO.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
              >
                Open Official Portal
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </Card>
        </div>

        {/* Immediate Step-by-Step Guide */}
        <Card>
          <h2 className="text-lg sm:text-xl font-heading font-semibold text-[#0F172A]">
            What to Do Immediately After Financial Fraud or a Scam Call
          </h2>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            {REPORTING_INFO.immediateActions.map((item) => (
              <div
                key={item.step}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70"
              >
                <h3 className="font-semibold text-sm sm:text-base text-[#0F172A]">{item.step}</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </Card>

        {/* Evidence Preservation + Additional Official Portals */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7">
            <div className="flex items-center gap-2 text-[#0F172A]">
              <FileText className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
              <h2 className="text-lg font-heading font-semibold">What Evidence to Preserve</h2>
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-[#64748B]">
              Do not delete messages or call logs. Collect these details before filing your report:
            </p>
            <ul className="mt-4 space-y-2.5">
              {REPORTING_INFO.evidenceChecklist.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#0F172A]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="lg:col-span-5">
            <h2 className="text-lg font-heading font-semibold text-[#0F172A]">
              Additional Verified Government Resources
            </h2>
            <div className="mt-4 space-y-3">
              <a
                href={REPORTING_INFO.sancharSaathiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-4 rounded-xl border border-slate-200 hover:border-[#2563EB] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 font-semibold text-sm text-[#2563EB]">
                  <span>Sanchar Saathi / Chakshu Portal</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  Report suspected scam calls, SMS, or WhatsApp impersonation numbers (DoT).
                </p>
              </a>

              <a
                href={REPORTING_INFO.certInUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-4 rounded-xl border border-slate-200 hover:border-[#2563EB] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 font-semibold text-sm text-[#2563EB]">
                  <span>CERT-In (Indian Computer Emergency Response Team)</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  Official cybersecurity advisories and vulnerability alerts for citizens and
                  organizations.
                </p>
              </a>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

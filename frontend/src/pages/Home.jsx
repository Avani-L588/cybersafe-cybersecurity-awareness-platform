import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  MailWarning,
  ShieldAlert,
  Smartphone,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  HelpCircle,
  PhoneCall,
  ExternalLink,
  Lightbulb,
  Lock,
  Eye,
  TrendingUp,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { Card } from '../components/Card';
import { useCyberSafe } from '../context/CyberSafeContext';
import { api } from '../services/api';
import { UI_LABELS, CYBER_SAFETY_TIPS } from '../data/educationalContent';

const THREAT_CATEGORIES = [
  {
    title: 'Phishing Attacks',
    badge: '12 Interactive Scenarios',
    icon: MailWarning,
    color: 'text-[#2563EB] bg-blue-50',
    description:
      'Learn to inspect fake bank KYC SMS alerts, lookalike login links, malicious email attachments, and UPI cashback traps before clicking.',
    to: '/phishing',
    cta: 'Launch Phishing Simulator',
  },
  {
    title: 'Digital Arrest Scams',
    badge: 'Interactive Roleplay',
    icon: ShieldAlert,
    color: 'text-amber-700 bg-amber-50',
    description:
      'Understand how scammers impersonate police, customs, or cyber officers on video calls—and practice the safest steps to disconnect and verify.',
    to: '/digital-arrest',
    cta: 'Explore Digital Arrest Guide',
  },
  {
    title: 'Malicious Applications',
    badge: 'Rule-Based Checker',
    icon: Smartphone,
    color: 'text-cyan-700 bg-cyan-50',
    description:
      'Discover why sideloaded APKs and excessive permissions like SMS, Contacts, or Accessibility Services expose your privacy and savings.',
    to: '/app-safety',
    cta: 'Open App Safety Checker',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Take the 10-Question Pre-Test',
    desc: 'Establish your honest baseline across phishing, digital arrest, and app safety without sharing personal data.',
  },
  {
    step: '02',
    title: 'Explore Threat Modules & Simulators',
    desc: 'Inspect realistic fictional messages, respond to simulated scam calls, and test app permission risks.',
  },
  {
    step: '03',
    title: 'Test Yourself in the 30-Question Quiz',
    desc: 'Practice across beginner, intermediate, and advanced questions with clear explanations for every answer.',
  },
  {
    step: '04',
    title: 'Complete the Post-Test & Track Progress',
    desc: 'Measure real percentage-point awareness improvement and earn learning badges on your dashboard.',
  },
];

export function Home() {
  const { language } = useCyberSafe();
  const labels = UI_LABELS[language] || UI_LABELS.en;
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .getAnalyticsOverview()
      .then((data) => {
        if (active) setAnalytics(data);
      })
      .catch(() => {
        // Non-blocking on homepage if API is temporarily offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-cyber-hero text-white relative overflow-hidden">
        <div className="bg-cyber-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#22D3EE] text-xs sm:text-sm font-medium mb-6">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Societal Cybersecurity Awareness Platform</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-heading font-bold tracking-tight leading-tight">
                {labels.tagline}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                Discover, understand and protect yourself from phishing attacks, digital arrest
                scams and malicious applications through interactive cybersecurity awareness.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-white font-semibold shadow-lg shadow-blue-900/30 transition-colors"
                >
                  START LEARNING
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href="#threats"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold transition-colors"
                >
                  EXPLORE CYBER THREATS
                </a>
              </div>

              <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 border-t border-white/10 text-sm">
                <div className="flex items-center gap-2.5 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
                  <span>100% Anonymous Learning</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
                  <span>Safe Fictional Simulations</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
                  <span>Built for Everyone</span>
                </div>
              </div>
            </div>

            {/* Original Vector Cybersecurity Shield & Interactive Readiness Panel */}
            <div className="lg:col-span-5">
              <div className="bg-[#111C35]/95 border border-slate-700/80 rounded-3xl p-6 sm:p-7 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
                  <div className="flex items-center gap-3">
                    <svg
                      viewBox="0 0 64 64"
                      className="w-11 h-11 shrink-0"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="shieldGrad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#2563EB" />
                          <stop offset="100%" stopColor="#22D3EE" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M32 4L10 13v16c0 14.5 9.4 27.6 22 31 12.6-3.4 22-16.5 22-31V13L32 4z"
                        fill="url(#shieldGrad)"
                        fillOpacity="0.22"
                        stroke="url(#shieldGrad)"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M23 32l6 6 12-13"
                        fill="none"
                        stroke="#22D3EE"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <div>
                      <p className="text-sm font-semibold text-white">Threat Defense Readiness</p>
                      <p className="text-xs text-slate-400">3 Core Awareness Pillars</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300">
                    Safe Mode
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  <Link
                    to="/phishing"
                    className="p-3.5 rounded-2xl bg-[#0B1220]/85 border border-slate-800 hover:border-[#22D3EE]/50 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <MailWarning className="w-5 h-5 text-[#22D3EE] shrink-0" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-medium text-white">Phishing Inspector</p>
                        <p className="text-xs text-slate-400">Spot spoofed senders & links</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#22D3EE]">Practice →</span>
                  </Link>

                  <Link
                    to="/digital-arrest"
                    className="p-3.5 rounded-2xl bg-[#0B1220]/85 border border-slate-800 hover:border-[#22D3EE]/50 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-medium text-white">Digital Arrest Defense</p>
                        <p className="text-xs text-slate-400">Verify fake authority calls</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#22D3EE]">Simulate →</span>
                  </Link>

                  <Link
                    to="/app-safety"
                    className="p-3.5 rounded-2xl bg-[#0B1220]/85 border border-slate-800 hover:border-[#22D3EE]/50 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Smartphone className="w-5 h-5 text-[#3B82F6] shrink-0" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-medium text-white">App Permission Checker</p>
                        <p className="text-xs text-slate-400">Context-aware risk guidance</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#22D3EE]">Analyze →</span>
                  </Link>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-700/80 flex items-center justify-between text-xs text-slate-400">
                  <span>Pre-test → Learn → Post-test</span>
                  <Link to="/assessment" className="text-[#22D3EE] font-semibold hover:underline">
                    Start Pre-Test
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Threat Overview & Three Learning Categories */}
      <section id="threats" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Cybersecurity Threat Overview
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-heading font-bold text-[#0F172A]">
            Three Major Digital Threats Every User Should Recognize
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#64748B] leading-relaxed">
            Most online fraud succeeds not by breaking encryption, but by exploiting urgency, fear,
            or unfamiliarity. Explore each module below in plain, practical language.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {THREAT_CATEGORIES.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.title}
                className="flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className={`p-3 rounded-xl ${item.color}`}>
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-[#64748B]">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-heading font-semibold text-[#0F172A]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#64748B] leading-relaxed">{item.description}</p>
                </div>

                <Link
                  to={item.to}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                >
                  {item.cta}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Why Cyber Awareness Matters & Interactive Highlights */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Why Cyber Awareness Matters
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-heading font-bold text-[#0F172A]">
                Empowering Students, Seniors, and First-Time Internet Users
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#64748B] leading-relaxed">
                Public advisories from India’s Ministry of Home Affairs (MHA) and the Indian Cyber
                Crime Coordination Centre (I4C) consistently emphasize that rapid recognition and
                immediate reporting on Helpline <strong className="text-[#0F172A]">1930</strong> and{' '}
                <strong className="text-[#0F172A]">cybercrime.gov.in</strong> are the strongest
                defenses against digital financial fraud.
              </p>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blue-50 text-[#2563EB] mt-0.5">
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm sm:text-base text-[#0F172A]">
                      Recognize Red Flags Before Acting
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B]">
                      Spot fake domains, suspicious urgency, and impossible "digital arrest" threats
                      before sharing any OTP or transferring money.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-cyan-50 text-cyan-700 mt-0.5">
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm sm:text-base text-[#0F172A]">
                      Privacy-First & Zero Personal Data Required
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B]">
                      CyberSafe uses anonymous participant identifiers and never asks for passwords,
                      OTPs, Aadhaar numbers, or bank details.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card className="bg-[#F8FAFC]">
                <HelpCircle className="w-6 h-6 text-[#2563EB]" aria-hidden="true" />
                <h3 className="mt-3 font-heading font-semibold text-base text-[#0F172A]">
                  30-Question Cyber Quiz
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#64748B]">
                  10 Phishing, 10 Digital Arrest, and 10 App Safety questions with backend scoring and
                  detailed explanations.
                </p>
                <Link
                  to="/quiz"
                  className="mt-4 inline-block text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Take the Quiz →
                </Link>
              </Card>

              <Card className="bg-[#F8FAFC]">
                <ClipboardCheck className="w-6 h-6 text-emerald-600" aria-hidden="true" />
                <h3 className="mt-3 font-heading font-semibold text-base text-[#0F172A]">
                  Pre & Post Assessments
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#64748B]">
                  Measure real awareness improvement with comparable 10-question tests and live
                  analytics charts.
                </p>
                <Link
                  to="/assessment"
                  className="mt-4 inline-block text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Open Assessments →
                </Link>
              </Card>

              <Card className="bg-[#F8FAFC] sm:col-span-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB]">
                      <Lightbulb className="w-4 h-4" aria-hidden="true" />
                      <span>10-Category Actionable Library</span>
                    </div>
                    <h3 className="mt-1 font-heading font-semibold text-base text-[#0F172A]">
                      Everyday Cyber Safety Tips for UPI, Banking, Wi-Fi & Passwords
                    </h3>
                  </div>
                  <Link
                    to="/safety-tips"
                    className="px-4 py-2 rounded-xl bg-[#111C35] text-white text-xs font-semibold hover:bg-[#0B1220] shrink-0 text-center"
                  >
                    Browse {CYBER_SAFETY_TIPS.length} Categories
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How CyberSafe Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Structured Learning Path
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-heading font-bold text-[#0F172A]">
            How CyberSafe Works
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WORKFLOW_STEPS.map((item) => (
            <Card key={item.step}>
              <span className="text-2xl font-heading font-bold text-[#2563EB]">{item.step}</span>
              <h3 className="mt-3 font-heading font-semibold text-base text-[#0F172A]">
                {item.title}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
            </Card>
          ))}
        </div>

        {/* Genuine Live Societal Impact Summary */}
        {analytics && (
          <Card className="mt-10 bg-gradient-to-r from-blue-50/70 via-white to-cyan-50/60 border-blue-200">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                  <span>Live Measured Societal Impact (Real Database Records)</span>
                </div>
                <h3 className="mt-1.5 text-lg sm:text-xl font-heading font-bold text-[#0F172A]">
                  Transparent Pre-Test vs. Post-Test Evaluation
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
                  {analytics.matchedParticipantsCount > 0
                    ? `Across ${analytics.matchedParticipantsCount} matched participant(s) who completed both assessments, average score moved from ${analytics.averagePretestPercentage}% to ${analytics.averagePosttestPercentage}% (${analytics.averageImprovement >= 0 ? '+' : ''}${analytics.averageImprovement} percentage points).`
                    : 'No matched pre-test and post-test pairs have been submitted yet. Take the Pre-Test and Post-Test to contribute real, anonymous learning data.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <div className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-center">
                  <p className="text-[11px] text-[#64748B]">Assessments Completed</p>
                  <p className="text-xl font-heading font-bold text-[#0F172A]">
                    {analytics.totalCompletedAssessments}
                  </p>
                </div>
                <Link
                  to="/assessment"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                >
                  View Analytics
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Card>
        )}
      </section>

      {/* Emergency Reporting Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-[#111C35] text-white rounded-3xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[#22D3EE] text-xs font-semibold uppercase tracking-wider">
              <PhoneCall className="w-4 h-4" aria-hidden="true" />
              <span>Emergency Cybercrime Assistance (India)</span>
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-heading font-bold">
              Lost Money or Received a Fraud Threat? Report Immediately.
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-300">
              Call the National Financial Cyber Fraud Helpline{' '}
              <strong className="text-white">1930</strong> or file a complaint on the official
              Government of India Cyber Crime Portal.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#22D3EE] text-[#0B1220] font-semibold text-sm hover:bg-cyan-300 transition-colors"
            >
              Visit cybercrime.gov.in
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
            <Link
              to="/reporting"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-colors"
            >
              Reporting Checklist
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CyberSafeProvider } from './context/CyberSafeContext';
import { LoadingState } from './components/LoadingState';
import { Home } from './pages/Home';

const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const Phishing = lazy(() => import('./pages/Phishing').then((m) => ({ default: m.Phishing })));
const DigitalArrest = lazy(() =>
  import('./pages/DigitalArrest').then((m) => ({ default: m.DigitalArrest }))
);
const AppSafety = lazy(() => import('./pages/AppSafety').then((m) => ({ default: m.AppSafety })));
const Quiz = lazy(() => import('./pages/Quiz').then((m) => ({ default: m.Quiz })));
const Assessment = lazy(() =>
  import('./pages/Assessment').then((m) => ({ default: m.Assessment }))
);
const SafetyTips = lazy(() =>
  import('./pages/SafetyTips').then((m) => ({ default: m.SafetyTips }))
);
const Reporting = lazy(() => import('./pages/Reporting').then((m) => ({ default: m.Reporting })));

export function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
          <LoadingState message="Loading CyberSafe module..." />
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/phishing" element={<Phishing />} />
        <Route path="/digital-arrest" element={<DigitalArrest />} />
        <Route path="/app-safety" element={<AppSafety />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/assessment" element={<Assessment />} />
        <Route path="/safety-tips" element={<SafetyTips />} />
        <Route path="/reporting" element={<Reporting />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <CyberSafeProvider>
        <AppRoutes />
      </CyberSafeProvider>
    </BrowserRouter>
  );
}

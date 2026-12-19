'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import PlaceholderBanner from '@/components/PlaceholderBanner';

export default function AppShell({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-h-screen flex-col lg:pl-64">
        <Navbar onOpenMenu={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <PlaceholderBanner />
          {children}
        </main>
        <footer className="border-t border-slate-800/70 px-4 py-4 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
          CloudWise – Smart Cloud Service & Cost Advisor · ABES Engineering College Cloud Computing Hackathon ·
          Deterministic educational simulation (no real cloud VM provisioning).
        </footer>
      </div>
    </div>
  );
}

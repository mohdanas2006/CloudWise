import './globals.css';
import AppShell from '@/components/AppShell';

export const metadata = {
  title: 'CloudWise – Smart Cloud Service & Cost Advisor',
  description:
    'ABES Engineering College Cloud Computing Hackathon project: Cloud Service & Deployment Model Advisors, Cost Calculator, 24-Hour Auto-Scaling Simulator, and Cost Comparison (Roll #724 · VAR-24).',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="app-bg min-h-screen text-slate-100 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}

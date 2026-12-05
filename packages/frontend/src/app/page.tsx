import { DemoModalProvider } from '@/components/landing/DemoModal';
import { Navbar } from '@/components/landing/Navbar';
import { Hero } from '@/components/landing/Hero';
import { TrustStrip } from '@/components/landing/TrustStrip';
import { CommandCenter } from '@/components/landing/CommandCenter';
import { FeatureTabs } from '@/components/landing/FeatureTabs';
import { RoleCards } from '@/components/landing/RoleCards';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { FaqAccordion } from '@/components/landing/FaqAccordion';
import { ClosingCta } from '@/components/landing/ClosingCta';
import { Footer } from '@/components/landing/Footer';

export default function HomePage() {
  return (
    <DemoModalProvider>
      <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />
        <main>
          <Hero />
          <TrustStrip />
          <CommandCenter />
          <FeatureTabs />
          <RoleCards />
          <HowItWorks />
          <FaqAccordion />
          <ClosingCta />
        </main>
        <Footer />
      </div>
    </DemoModalProvider>
  );
}

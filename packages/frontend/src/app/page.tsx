import type { Metadata } from "next";
import { DemoModalProvider } from "@/components/landing/DemoModal";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { TrustStrip } from "@/components/landing/TrustStrip";
import { CommandCenter } from "@/components/landing/CommandCenter";
import { FeatureTabs } from "@/components/landing/FeatureTabs";
import { RoleCards } from "@/components/landing/RoleCards";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { ClosingCta } from "@/components/landing/ClosingCta";
import { Footer } from "@/components/landing/Footer";
import { JsonLd } from "@/components/seo/JsonLd";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  title: "VyparFlow — Multi-Tenant POS & HR Platform for Franchises",
  description:
    "VyparFlow is a multi-tenant Point of Sale (POS) and HR management platform designed for multi-branch franchises. Unify offline-first billing, inter-branch inventory, shift clock-ins, and payroll.",
  alternates: {
    canonical: "/",
  },
};

const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "VyparFlow",
  url: APP_URL,
  email: "founders@VyparFlow.io",
  description:
    "Multi-tenant Point of Sale (POS) and HR management platform for multi-branch franchises.",
};

const SOFTWARE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "VyparFlow",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: APP_URL,
  description:
    "Multi-tenant Point of Sale and Workforce Management software for multi-branch franchises with offline-first POS sync, PostgreSQL Row-Level Security, and terminal shift clock-ins.",
  featureList: [
    "Multi-tenant data isolation per franchisee",
    "Offline-first POS billing and queue sync",
    "Inter-branch stock transfers and multi-store loyalty",
    "PIN and biometric POS terminal clock-ins",
    "Multi-branch floating staff rosters and automated overtime payroll",
  ],
};

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What happens if a branch loses internet during peak hours?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "VyparFlow queues bills locally on the terminal in offline-first mode so cashiers never stop checking out customers. Once connectivity returns, queued receipts and stock deductions sync automatically in order.",
      },
    },
    {
      "@type": "Question",
      name: "How is data separated between HQ and individual franchisees?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Each franchisee operates inside an isolated tenant workspace with tenant_id scoping and PostgreSQL Row-Level Security. HQ receives aggregated royalty and sales roll-ups without exposing private franchisee records across tenants.",
      },
    },
    {
      "@type": "Question",
      name: "Can employees work shifts across multiple branches under one profile?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Floating staff profiles allow managers to schedule an employee across multiple outlets, track clock-ins per terminal, and consolidate overtime and commissions into a single payroll summary.",
      },
    },
    {
      "@type": "Question",
      name: "What perks do Founding Franchise Partners receive?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Founding Franchise Partners receive priority white-glove onboarding, direct access to our product engineering team during rollout, and locked-in early partner pricing for their first 5 branches.",
      },
    },
  ],
};

const HOW_TO_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to launch a new franchise branch on VyparFlow",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Spin up an isolated tenant workspace",
      text: "Provision a dedicated franchisee or branch workspace from your HQ master template—complete with catalog, tax rules, and permissions.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Assign staff roles & link POS terminals",
      text: "Invite branch managers and cashiers, assign shift schedules, and pair local POS registers remotely in minutes.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Go live & monitor from HQ",
      text: "Start billing immediately—even offline—while HQ tracks real-time branch sales, stock transfers, and shift attendance.",
    },
  ],
};

export default function HomePage() {
  return (
    <DemoModalProvider>
      <JsonLd data={ORGANIZATION_SCHEMA} />
      <JsonLd data={SOFTWARE_SCHEMA} />
      <JsonLd data={FAQ_SCHEMA} />
      <JsonLd data={HOW_TO_SCHEMA} />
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

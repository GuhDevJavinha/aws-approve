import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactElement } from "react";
import { FaqSection } from "@/components/landing/faq-section";
import { FinalCtaSection } from "@/components/landing/final-cta-section";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingNav } from "@/components/landing/landing-nav";
import { PracticeSection } from "@/components/landing/practice-section";
import { SimuladosSection } from "@/components/landing/simulados-section";
import { getSession } from "@/lib/auth/dal";

const TITLE = "AWS Approve — Simulados de certificação AWS, Google Cloud e GitHub";
const DESCRIPTION =
  "Treine para certificações de nuvem com simulados no formato oficial: cronômetro, nota de corte e gabarito na hora.";

// TODO: criar a imagem Open Graph do novo visual e definir metadataBase com o domínio de produção
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    locale: "pt_BR",
    siteName: "AWS Approve",
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default async function HomePage(): Promise<ReactElement> {
  const session = await getSession();
  if (session) redirect("/simulados");

  return (
    <>
      <LandingNav />
      <main>
        <HeroSection />
        <PracticeSection />
        <SimuladosSection />
        <HowItWorksSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <LandingFooter />
    </>
  );
}

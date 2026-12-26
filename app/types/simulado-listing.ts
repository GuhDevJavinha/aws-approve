import type { CertificationProvider } from "./certification";

export interface SimuladoListing {
  slug: string;
  href: string;
  provider: CertificationProvider;
  code: string;
  title: string;
  examQuestionCount: number;
  examDurationMinutes: number;
  passingScore: number;
  savedScore: number | undefined;
}

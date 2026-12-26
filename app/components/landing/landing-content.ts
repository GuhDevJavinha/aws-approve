export type LandingLink = { label: string; href: string };

export type Step = { title: string; description: string };

export type FeaturedExam = { code: string; title: string; questions: number; minutes: number; passingScore: number };

export type FaqItem = { question: string; answer: string };

export const NAV_LINKS: readonly LandingLink[] = [
  { label: "Simulados", href: "#simulados" },
  { label: "Como funciona", href: "#como-funciona" },
  { label: "Perguntas", href: "#faq" },
];

export const FEATURED_EXAMS: readonly FeaturedExam[] = [
  { code: "DVA-C02", title: "AWS Developer Associate", questions: 65, minutes: 130, passingScore: 72 },
  { code: "SAP-C02", title: "AWS Solutions Architect Professional", questions: 75, minutes: 180, passingScore: 75 },
  { code: "DOP-C02", title: "AWS DevOps Engineer Professional", questions: 75, minutes: 180, passingScore: 75 },
  { code: "DEA-C01", title: "AWS Data Engineer Associate", questions: 65, minutes: 130, passingScore: 72 },
  { code: "AIF-C01", title: "AWS AI Practitioner", questions: 65, minutes: 90, passingScore: 70 },
  { code: "GH-200", title: "GitHub Actions", questions: 65, minutes: 120, passingScore: 70 },
];

export const STEPS: readonly Step[] = [
  {
    title: "Crie sua conta",
    description: "Leva menos de um minuto: e-mail, senha e o código de confirmação.",
  },
  {
    title: "Escolha a certificação",
    description: "AWS, Google Cloud ou GitHub, organizadas por nível.",
  },
  {
    title: "Faça o simulado",
    description: "Modo treino com gabarito na hora, ou prova real contra o relógio.",
  },
];

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "É grátis?",
    answer: "Sim. Você cria a conta e faz todos os simulados sem pagar nada.",
  },
  // TODO: confirmar com o autor que as questões não são as da prova oficial (spec: [CONFIRMAR])
  {
    question: "As questões são as da prova oficial?",
    answer: "Não. São questões de prática no estilo e nos domínios cobrados pela prova.",
  },
  {
    question: "Funciona no celular?",
    answer: "Sim, a prova roda no navegador do celular e do computador.",
  },
  {
    question: "Meu progresso fica salvo?",
    answer:
      "As provas concluídas ficam no histórico da sua conta, com todas as respostas. A prova em andamento fica salva no navegador em que você começou.",
  },
  {
    question: "Quais certificações vêm a seguir?",
    answer: "Novas provas entram aos poucos no catálogo, sem data definida.",
  },
];

export const FOOTER_LINKS: readonly LandingLink[] = [
  { label: "Entrar", href: "/login" },
  { label: "Criar conta", href: "/cadastro" },
];

export const DISCLAIMER = "Não afiliado à AWS, Google, Microsoft ou GitHub.";

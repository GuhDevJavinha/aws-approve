import type { NavItem } from "@/types/navigation";

export const NAV_ITEMS: NavItem[] = [
  { label: "Simulados", href: "/simulados" },
  { label: "Certificações", href: "/certificacoes" },
  { label: "Histórico", href: "/historico" },
  { label: "Conta", href: "/conta" },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

import Link from "next/link";
import type { ReactElement } from "react";
import { Container } from "./container";
import { DISCLAIMER, FOOTER_LINKS } from "./landing-content";

export function LandingFooter(): ReactElement {
  return (
    <footer className="py-8 text-[0.9375rem] text-muted-foreground">
      <Container className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
        <p>
          <span className="font-semibold text-foreground">AWS Approve</span>, por{" "}
          <a
            href="https://www.guhdev.me/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Gustavo Ribeiro
          </a>
        </p>
        <ul className="flex gap-6">
          {FOOTER_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="underline-offset-4 hover:text-foreground hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <p>{DISCLAIMER}</p>
      </Container>
    </footer>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

const THEMES = [
  { id: "light", label: "Tema claro", icon: Sun },
  { id: "dark", label: "Tema escuro", icon: Moon },
] as const;

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <div role="group" aria-label="Tema" className="flex shrink-0 items-center rounded-full border border-border p-0.5">
      {THEMES.map(({ id, label, icon: Icon }) => {
        const isActive = mounted && resolvedTheme === id;

        return (
          <button
            key={id}
            type="button"
            aria-label={label}
            title={label}
            aria-pressed={isActive}
            onClick={() => setTheme(id)}
            className={cn(
              "grid size-8 cursor-pointer place-items-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
              isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon aria-hidden className="size-4" />
          </button>
        );
      })}
    </div>
  );
}

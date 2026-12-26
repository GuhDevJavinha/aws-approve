import type { ReactNode } from "react";

export function ExamWorkspace({ children, sheet, footer }: { children: ReactNode; sheet: ReactNode; footer: ReactNode }) {
  return (
    <div className="grid w-full flex-1 content-start lg:grid-cols-[minmax(0,1fr)_31rem]">
      <div className="flex min-w-0 flex-col">
        <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</main>
        <div className="sticky bottom-0 z-10 mt-auto border-t border-border bg-background">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-2 px-4 py-3 sm:px-8 lg:px-12 lg:py-4">
            {footer}
          </div>
        </div>
      </div>
      {sheet}
    </div>
  );
}

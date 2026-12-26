import type { ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ContainerProps = { children: ReactNode; className?: string };

export function Container({ children, className }: ContainerProps): ReactElement {
  return <div className={cn("mx-auto w-full max-w-[90rem] px-4 sm:px-8 lg:px-12", className)}>{children}</div>;
}

import type { ReactNode } from "react";

export function AppShell(props: { title: string; children: ReactNode }) {
  return props.children;
}

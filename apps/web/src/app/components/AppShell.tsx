import type { ReactNode } from "react";
import type { ScreenConfig } from "@server-drive-ui/shared";
import { useThemeVariables } from "../../lib/useThemeVariables";
import { Sidebar } from "./Sidebar";

interface AppShellProps {
  children: ReactNode;
  theme?: ScreenConfig["theme"];
}

export function AppShell({ children, theme }: AppShellProps) {
  const { style } = useThemeVariables(theme, { applyToDocument: true });

  return (
    <div
      style={style}
      className="flex h-screen overflow-hidden bg-theme-background text-[var(--color-text)]"
    >
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-theme-background">
        <div className="p-4 md:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}

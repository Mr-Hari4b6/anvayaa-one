import "./globals.css";
import type { ReactNode } from "react";
export const metadata = { title: "Anvayaa One", description: "Every answer about care, in one place.", icons: { icon: "/logo-mark.svg" }, robots: { index: false, follow: false } };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}

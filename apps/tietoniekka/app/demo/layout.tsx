// SEURADEMOT — piilotetut demosivut seuroille (3.12.2026). Ei Tietoniekan ylä- tai alatunnistetta,
// ei sivukartassa, ei indeksoida (metadata + X-Robots-Tag next.config.mjs:ssä).
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}

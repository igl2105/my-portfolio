import type { Metadata } from "next";
import "@fontsource-variable/geist/index.css";
import "./globals.css";
export const metadata: Metadata = {
  title: "Vatsal Vachhani — AI Engineer & Systems Architect",
  description:
    "Vatsal Vachhani builds autonomous workflows, local-first AI, and full-stack software in Gujarat, India. Explore RevFlow, finance and voice agents, and edge vision.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

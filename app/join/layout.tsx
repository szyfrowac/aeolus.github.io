import type { Metadata } from "next";

export const metadata: Metadata = { title: "Join Aeolus" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

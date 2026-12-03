import type { Metadata } from "next";

export const metadata: Metadata = { title: "Club handbook · Learn" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About & History",
  description:
    "How Aeolus grew from its 2019 founding and ISDC milestone at BITS Pilani Hyderabad into national autonomous UAV competitions, FPV night racing, and aerial robotics research.",
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}

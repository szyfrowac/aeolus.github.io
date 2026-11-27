import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sponsors & Partners",
  description:
    "Partner with Aeolus, the student aerial robotics club of BITS Pilani Hyderabad Campus, across national UAV competitions, night FPV racing, and open research.",
};

export default function SponsorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

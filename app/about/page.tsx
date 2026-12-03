import { getFlightSites, getMilestones } from "@/lib/data";
import { AboutClient } from "./about-client";

export const revalidate = 300;

export default async function AboutPage() {
  const [sites, milestones] = await Promise.all([getFlightSites(), getMilestones()]);
  return <AboutClient sites={sites} milestones={milestones} />;
}

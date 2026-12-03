import { getTeam } from "@/lib/data";
import { TeamClient } from "./team-client";

export const revalidate = 300;

export default async function TeamPage() {
  const { current, alumni } = await getTeam();
  return <TeamClient current={current} alumni={alumni} />;
}

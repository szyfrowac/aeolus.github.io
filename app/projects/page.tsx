import { getProjects } from "@/lib/data";
import { ProjectsClient } from "./projects-client";

export const revalidate = 300;

export default async function ProjectsPage() {
  return <ProjectsClient projects={await getProjects()} />;
}

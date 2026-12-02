export const APPLICATION_STATUSES = ["new", "reviewing", "accepted", "declined"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const APPLICATION_STATUS_LABEL: Record<ApplicationStatus, string> = {
  new: "New",
  reviewing: "Reviewing",
  accepted: "Accepted",
  declined: "Declined",
};

export type Application = {
  id: string;
  created_at: string;
  name: string;
  id_number: string;
  email: string;
  team: string;
  why_join: string;
  projects_worked_on: string;
  github_link: string | null;
  status: ApplicationStatus;
  admin_note: string | null;
  reviewed_by: string | null;
  updated_at: string;
};

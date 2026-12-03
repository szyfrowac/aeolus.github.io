import { NextResponse, type NextRequest } from "next/server";
import { can, getViewer } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import type { Application } from "@/lib/admin/applications-shared";

// Spreadsheet apps run cells starting with = + - @ as formulas; prefix them so they stay text.
const cell = (v: unknown) => {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(request: NextRequest) {
  const viewer = await getViewer();
  if (!viewer || !can.viewApplications(viewer.role)) return new NextResponse("Not allowed", { status: 403 });

  const status = request.nextUrl.searchParams.get("status");
  const team = request.nextUrl.searchParams.get("team");
  const supabase = await createSessionClient();
  let query = supabase.from("applications").select("*").order("created_at", { ascending: false });
  if (status && status !== "all") query = query.eq("status", status);
  if (team && team !== "all") query = query.eq("team", team);
  const { data, error } = await query;
  if (error) return new NextResponse(error.message, { status: 500 });

  const cols: (keyof Application)[] = ["created_at", "name", "id_number", "email", "team", "status", "github_link", "why_join", "projects_worked_on", "admin_note", "reviewed_by"];
  const csv = [cols.join(","), ...((data ?? []) as Application[]).map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="aeolus-applications-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

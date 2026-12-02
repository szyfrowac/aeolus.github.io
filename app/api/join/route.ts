import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { supabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

export const runtime = "nodejs";

type JoinPayload = {
  name?: string;
  idNumber?: string;
  email?: string;
  whyJoin?: string;
  team?: string;
  githubLink?: string;
  projectsWorkedOn?: string;
};

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function toA1SheetRange(sheetTitle: string, cellsRange: string) {
  const escapedTitle = sheetTitle.replace(/'/g, "''");
  return `'${escapedTitle}'!${cellsRange}`;
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function unwrapQuoted(value: string) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function resolvePrivateKey() {
  const raw = process.env.GOOGLE_SHEETS_PRIVATE_KEY;
  if (raw) {
    return unwrapQuoted(raw).replace(/\\n/g, "\n");
  }

  const base64Raw = process.env.GOOGLE_SHEETS_PRIVATE_KEY_BASE64;
  if (!base64Raw) {
    return null;
  }

  try {
    const decoded = Buffer.from(base64Raw, "base64").toString("utf8");
    return unwrapQuoted(decoded).replace(/\\n/g, "\n");
  } catch {
    return null;
  }
}

function validate(payload: JoinPayload) {
  const requiredFields: Array<keyof JoinPayload> = [
    "name",
    "idNumber",
    "email",
    "whyJoin",
    "team",
    "projectsWorkedOn",
  ];

  for (const field of requiredFields) {
    if (!clean(payload[field])) {
      return `${field} is required`;
    }
  }

  const limits: Partial<Record<keyof JoinPayload, number>> = {
    name: 120, idNumber: 40, email: 200, team: 60, whyJoin: 4000, projectsWorkedOn: 4000, githubLink: 300,
  };
  for (const [field, max] of Object.entries(limits)) {
    if (clean(payload[field as keyof JoinPayload]).length > max!) return `${field} is too long (max ${max} characters).`;
  }

  const email = clean(payload.email);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return "Please provide a valid email address.";
  }

  return null;
}

/** Saves to the database, shown to admins at /admin/applications. */
async function saveToDatabase(payload: JoinPayload) {
  if (!supabaseConfigured) return false;
  const { error } = await createPublicClient()
    .from("applications")
    .insert({
      name: clean(payload.name),
      id_number: clean(payload.idNumber),
      email: clean(payload.email),
      team: clean(payload.team),
      why_join: clean(payload.whyJoin),
      projects_worked_on: clean(payload.projectsWorkedOn),
      github_link: clean(payload.githubLink) || null,
    });
  if (error) {
    console.error("Join form: database save failed", error);
    return false;
  }
  return true;
}

/** Optional copy to the club's Google Sheet, when its credentials are set. */
async function saveToSheet(payload: JoinPayload) {
  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL?.trim();
  const privateKey = resolvePrivateKey();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const sheetName = process.env.GOOGLE_SHEETS_SHEET_NAME ?? "Inductions - Rolling";
  if (!clientEmail || !privateKey || !spreadsheetId || !privateKey.includes("BEGIN PRIVATE KEY")) return false;

  try {
    const auth = new google.auth.JWT({ email: clientEmail, key: privateKey, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
    const sheets = google.sheets({ version: "v4", auth });
    const metadata = await sheets.spreadsheets.get({ spreadsheetId, fields: "sheets.properties.title" });
    const titles = metadata.data.sheets?.map((x) => x.properties?.title).filter((t): t is string => Boolean(t)) ?? [];
    if (titles.length === 0) return false;
    const title = titles.find((t) => normalize(t) === normalize(sheetName)) ?? titles[0];

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: toA1SheetRange(title, "A:H"),
      valueInputOption: "RAW",
      requestBody: {
        values: [[
          new Date().toISOString(),
          clean(payload.name),
          clean(payload.idNumber),
          clean(payload.email),
          clean(payload.whyJoin),
          clean(payload.team),
          clean(payload.githubLink),
          clean(payload.projectsWorkedOn),
        ]],
      },
    });
    return true;
  } catch (error) {
    console.error("Join form: Google Sheets save failed", error);
    return false;
  }
}

export async function POST(request: NextRequest) {
  let payload: JoinPayload;
  try {
    payload = (await request.json()) as JoinPayload;
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  const validationError = validate(payload);
  if (validationError) {
    return NextResponse.json({ message: validationError }, { status: 400 });
  }

  const [inDatabase, inSheet] = await Promise.all([saveToDatabase(payload), saveToSheet(payload)]);
  if (inDatabase || inSheet) {
    return NextResponse.json({ message: "Application submitted." }, { status: 200 });
  }

  return NextResponse.json(
    { message: `We could not save your application just now. Please try again, or email us at aeolus@hyderabad.bits-pilani.ac.in.` },
    { status: 500 }
  );
}

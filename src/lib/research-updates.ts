import { z } from "zod";

/** Fixed page labels. Free-text sources are refused so a signup cannot carry other fields. */
export const RESEARCH_UPDATE_SOURCES = ["homepage"] as const;
export type ResearchUpdateSource = (typeof RESEARCH_UPDATE_SOURCES)[number];

export const RESEARCH_UPDATE_COPY = {
  titleLead: "Research",
  titleEm: "updates.",
  body: "New reference sheets, storage guides, and lab calculation updates.",
  label: "Email address",
  placeholder: "name@example.com",
  button: "Email me updates",
  pending: "Saving",
  note: "One email address. Calculator entries stay on this page.",
  privacy: "How this address is stored",
  saved: "Saved. Reference sheets and calculator updates will go to this address.",
  duplicate: "This address is already on the list.",
  invalid: "Enter a valid email address.",
  limited: "Too many signups just now. Wait a few minutes and try again.",
  unavailable: "We could not save that address. Try again in a moment.",
} as const;

export type ResearchSignupStatus = "idle" | "invalid" | "limited" | "saved" | "duplicate" | "unavailable";

export type ResearchSignupState = {
  ok: boolean;
  status: ResearchSignupStatus;
  message: string;
};

export const RESEARCH_SIGNUP_IDLE: ResearchSignupState = { ok: false, status: "idle", message: "" };

/** Names the signup action must ignore. Present so a tampered post cannot be stored. */
export const RESEARCH_SIGNUP_FORBIDDEN_FIELDS = [
  "plan",
  "planId",
  "plan_id",
  "notes",
  "note",
  "compound",
  "peptide",
  "peptideName",
  "peptideSlug",
  "dose",
  "values",
  "calculator",
] as const;

const researchEmailSchema = z.string().trim().max(254).email().refine((value) => {
  const at = value.lastIndexOf("@");
  const local = value.slice(0, at);
  const domain = value.slice(at + 1);
  return local.length > 0 && local.length <= 64 && domain.includes(".") && !/[\s,]/.test(value);
}, "Enter a valid email address.");

export function normalizeResearchEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const parsed = researchEmailSchema.safeParse(value);
  if (!parsed.success) return null;
  return parsed.data.toLowerCase();
}

export function clientResearchEmailMessage(value: string): string {
  return normalizeResearchEmail(value) ? "" : RESEARCH_UPDATE_COPY.invalid;
}

function textField(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

function forbiddenPayload(formData: FormData): boolean {
  for (const key of RESEARCH_SIGNUP_FORBIDDEN_FIELDS) {
    if (!formData.has(key)) continue;
    const value = formData.get(key);
    if (value instanceof File) {
      if (value.size > 0) return true;
      continue;
    }
    if (typeof value === "string" && value.trim().length > 0) return true;
  }
  return false;
}

export type ResearchSignupInput =
  | { ok: true; email: string; source: ResearchUpdateSource; honeypot: boolean }
  | { ok: false; reason: "email" | "payload" };

/**
 * Reads the email, the honeypot, and the fixed source.
 * Other posted fields are refused and are not returned.
 */
export function readResearchSignup(formData: FormData): ResearchSignupInput {
  const email = normalizeResearchEmail(textField(formData.get("email")));
  if (!email) return { ok: false, reason: "email" };
  if (forbiddenPayload(formData)) return { ok: false, reason: "payload" };
  const rawSource = formData.get("source");
  const source = rawSource == null || rawSource === "" || rawSource === "homepage" ? "homepage" : null;
  if (!source) return { ok: false, reason: "payload" };
  const trap = formData.get("bwc_hp");
  const honeypot = trap instanceof File ? trap.size > 0 : typeof trap === "string" && trap.trim().length > 0;
  return { ok: true, email, source, honeypot };
}

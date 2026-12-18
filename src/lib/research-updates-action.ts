"use server";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { takeActionBudget } from "@/lib/security/action-budget";
import {
  readResearchSignup,
  RESEARCH_SIGNUP_IDLE,
  RESEARCH_UPDATE_COPY,
  type ResearchSignupState,
} from "@/lib/research-updates";

export async function subscribeToResearchUpdates(
  _previous: ResearchSignupState = RESEARCH_SIGNUP_IDLE,
  formData: FormData,
): Promise<ResearchSignupState> {
  const signup = readResearchSignup(formData);
  if (!signup.ok) {
    return signup.reason === "email"
      ? { ok: false, status: "invalid", message: RESEARCH_UPDATE_COPY.invalid }
      : { ok: false, status: "unavailable", message: RESEARCH_UPDATE_COPY.unavailable };
  }

  const allowed = await takeActionBudget("research-updates", signup.honeypot ? `trap:${signup.email}` : signup.email);
  if (!allowed) return { ok: false, status: "limited", message: RESEARCH_UPDATE_COPY.limited };
  if (signup.honeypot) return { ok: true, status: "saved", message: RESEARCH_UPDATE_COPY.saved };

  try {
    const existing = await prisma.researchSubscriber.findUnique({ where: { email: signup.email }, select: { id: true } });
    if (existing) return { ok: true, status: "duplicate", message: RESEARCH_UPDATE_COPY.duplicate };
    await prisma.researchSubscriber.create({ data: { email: signup.email, source: signup.source } });
    return { ok: true, status: "saved", message: RESEARCH_UPDATE_COPY.saved };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: true, status: "duplicate", message: RESEARCH_UPDATE_COPY.duplicate };
    }
    return { ok: false, status: "unavailable", message: RESEARCH_UPDATE_COPY.unavailable };
  }
}

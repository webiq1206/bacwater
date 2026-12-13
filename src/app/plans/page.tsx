import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { formatSyringeReading, formatUnits } from "@/lib/calc/format";
import type { CalcResult } from "@/lib/calc";
import { DevicePlansList } from "@/components/plan/device-plans-list";
import { ClaimDevicePlans } from "@/components/plan/claim-device-plans";
import { PlansWorkspace, type PlanSummary } from "@/components/plan/plans-workspace";

export const metadata = {
  title: "My Plans",
  description: "Your saved peptide reconstitution plans.",
  robots: { index: false, follow: false },
};

export default async function PlansPage() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;

  // Signed-out visitors still get their plans, the ones saved on this device,
  // read client-side from localStorage. No forced sign-in. Those plans live
  // only in the browser, so they keep the simple card list rather than the
  // account-backed workspace.
  if (!userId) {
    return (
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 sm:pb-32 sm:pt-24" data-clarity-mask="true">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow">Dashboard</div>
            <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
              My Plans
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Your saved reconstitution plans. Open, rename, or print anytime.
            </p>
          </div>
          <Button asChild variant="brand">
            <Link href="/plan">
              <Plus className="h-4 w-4" /> New plan
            </Link>
          </Button>
        </div>
        <DevicePlansList />
      </div>
    );
  }

  const plans = await prisma.plan.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  if (plans.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 sm:pb-32 sm:pt-24" data-clarity-mask="true">
        <ClaimDevicePlans />
        <div className="eyebrow">Dashboard</div>
        <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
          My Plans
        </h1>
        <EmptyState />
      </div>
    );
  }

  // The syringe reading is read from each stored snapshot so the queue matches
  // the plan page and the PDF exactly (same rounding, correct units/mL label).
  // Older or corrupt rows fall back to the denormalised column.
  const summaries: PlanSummary[] = plans.map((p) => {
    let readout: string;
    let injectionsPerWeek: number | null = null;
    try {
      const parsed = JSON.parse(p.data) as CalcResult;
      readout = formatSyringeReading(parsed.syringeReadout);
      if (
        typeof parsed.schedule?.injectionsPerWeek === "number" &&
        parsed.schedule.injectionsPerWeek >= 1
      ) {
        injectionsPerWeek = parsed.schedule.injectionsPerWeek;
      }
    } catch {
      readout = `${formatUnits(p.syringeUnits)} units`;
    }
    return {
      publicId: p.publicId,
      name: p.name,
      peptideName: p.peptideName,
      vialStrengthMg: p.vialStrengthMg,
      doseMcg: p.doseMcg,
      dosesPerVial: p.dosesPerVial,
      syringeUnits: p.syringeUnits,
      readout,
      injectionsPerWeek,
      archived: p.archived,
      dateMixed: p.dateMixed?.toISOString() ?? null,
      expirationDate: null,
      createdAt: p.createdAt.toISOString(),
    };
  });

  return (
    <div className="mx-auto max-w-[110rem] px-3 pb-16 pt-10 sm:px-6 sm:pt-16" data-clarity-mask="true">
      <ClaimDevicePlans />
      <PlansWorkspace plans={summaries} />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mt-6 rounded-3xl border border-border bg-card px-5 py-8 sm:p-12">
      <div className="mx-auto max-w-md text-center">
        <h2 className="font-serif text-2xl font-medium tracking-tight">Save your first calculation</h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Enter your numbers and review the result. Choose Save my plan to keep a copy here for later.
        </p>
        <div className="mt-6">
          <Button asChild variant="brand" size="lg">
            <Link href="/plan">
              Build my first plan <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
      <nav aria-label="More ways to get started" className="mt-8 grid gap-3 border-t border-border pt-6 sm:grid-cols-3">
        {[
          ["/learn","Read the guides"],
          ["/tools","Quick conversions"],
          ["/methodology","Check the formulas"],
        ].map(([href,title]) => <Link key={href} href={href}
          className="flex min-h-12 items-center justify-between gap-2 rounded-xl bg-muted px-4 py-3 text-sm font-medium hover:underline">
          {title}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true"/>
        </Link>)}
      </nav>
    </div>
  );
}

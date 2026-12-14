import { safeResultDisplay } from "@/lib/calc/display";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, Printer, Save, ArrowLeft, Sparkles } from "lucide-react";
import { prisma } from "@/lib/db";
import type { CalcResult } from "@/lib/calc";
import { PlanResults } from "@/components/plan/plan-results";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { PlanNotesForm } from "@/components/plan/plan-notes-form";
import { PlanQr } from "@/components/plan/plan-qr";
import { AiAssistantDrawer } from "@/components/plan/ai-assistant-drawer";
import { PlanNameEditor } from "@/components/plan/plan-name-editor";
import { RecordPlanView } from "@/components/plan/record-plan-view";
import { CopyLinkClient } from "@/components/plan/copy-link";
import { PlanShareButton } from "@/components/plan/plan-share-button";
import { PlanActionBar } from "@/components/plan/plan-action-bar";
import { PlanDuplicateButton } from "@/components/plan/plan-duplicate-button";
import { auth } from "@/lib/auth";
import { hasPlanAccess } from "@/lib/plan-access";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const plan = await prisma.plan.findUnique({ where: { publicId: id } });
  return {
    title: plan
      ? `${plan.peptideName ?? "Reconstitution plan"} - ${plan.publicId}`
      : "Plan not found",
    robots: { index: false, follow: false },
  };
}

export default async function PublicPlanPage({ params }: Props) {
  const { id } = await params;
  const plan = await prisma.plan.findUnique({ where: { publicId: id } });
  if (!plan) return notFound();

  // Plan links are shareable, so the person reading this may not be the person
  // who owns it. Editing writes to the plan now, so only offer it to someone
  // whose save would actually be accepted; everyone else gets a copy instead.
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  const canEdit = await hasPlanAccess(plan, userId);
  const displayName = (canEdit ? plan.name : null) || plan.peptideName || "Shared calculation";

  const result = safeResultDisplay(JSON.parse(plan.data) as CalcResult);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-14 sm:pt-20 pb-24 sm:pb-32" data-clarity-mask="true">
      <RecordPlanView publicId={plan.publicId} name={displayName} canEdit={canEdit} />
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <div className="eyebrow">
            Plan · {plan.publicId}
          </div>
          {canEdit ? (
            <PlanNameEditor
              publicId={plan.publicId}
              initialName={displayName}
            />
          ) : (
            // The rename action is authorized against the owner, so showing
            // the control to anyone else only offers an edit that silently
            // fails. Same heading styling as PlanNameEditor's, so the title
            // doesn't change size depending on who is looking at it.
            <div className="mt-1 flex items-center gap-2">
              <h1 className="min-w-0 break-words font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                {displayName}
              </h1>
            </div>
          )}
          <p className="text-sm text-muted-foreground mt-1">
            Saved {formatDate(plan.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/plans">
              <ArrowLeft className="h-4 w-4" /> My Plans
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/plan/${plan.publicId}/label`}>
              <Printer className="h-4 w-4" /> Preview label
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/plan/${plan.publicId}/pdf`}>
              <Download className="h-4 w-4" /> Download PDF
            </Link>
          </Button>
          <PlanShareButton
            url={`/plan/${plan.publicId}`}
            title={`${plan.peptideName ?? "Reconstitution"} plan`}
            text="Here's my peptide reconstitution plan from BACwater.ai"
          />
          {canEdit ? (
            <Button asChild variant="brand">
              <Link href={`/plan/${plan.publicId}/edit`}>
                <Save className="h-4 w-4" /> Edit
              </Link>
            </Button>
          ) : (
            <PlanDuplicateButton publicId={plan.publicId} />
          )}
        </div>
      </div>

      {!canEdit && <section className="mt-6 rounded-xl border border-border bg-accent p-5 no-print"><h2 className="font-serif text-xl">Check your own numbers</h2><p className="mt-2 text-sm">This is someone else&apos;s saved calculation. Use your own label and instructions for a separate calculation.</p><Button asChild variant="brand" className="mt-4"><Link href="/peptide-calculator?utm_source=shared&utm_medium=referral&utm_campaign=free_calculators">Open my calculator</Link></Button></section>}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_260px]">
        <div className="min-w-0">
          <PlanResults result={result} />

          {canEdit && <div className="mt-6 border border-border p-6 sm:p-8">
            <h3 className="font-semibold text-lg">Your notes</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Notes are private to your account or the device that saved this plan.
            </p>
            <div className="mt-4">
              <PlanNotesForm publicId={plan.publicId} initial={plan.notes || ""} />
            </div>
          </div>}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 h-fit no-print">
          <div className="border border-border p-5">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">
              Share
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Anyone with this link can read the calculation. They cannot change it or read your private notes.</p>
            <PlanQr publicId={plan.publicId} />
            <div className="mt-3 text-xs text-muted-foreground break-all">
              bacwater.ai/plan/{plan.publicId}
            </div>
            <div className="mt-3 flex flex-col gap-2">
              <PlanShareButton
                url={`/plan/${plan.publicId}`}
                title={`${plan.peptideName ?? "Reconstitution"} plan`}
                text="Here's my peptide reconstitution plan from BACwater.ai"
                className="w-full"
              />
              <CopyLinkClient publicId={plan.publicId} />
            </div>
          </div>

          <AiAssistantDrawer plan={result} />

          <div className="border border-border p-5">
            <div className="flex items-center gap-2 text-foreground">
              <Sparkles className="h-4 w-4" />
              <div className="text-sm font-medium">Tip</div>
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Use the printable label to stick on your reconstituted vial. Scan
              the QR code to jump right back to this plan.
            </p>
          </div>
        </aside>
      </div>

      <PlanActionBar
        publicId={plan.publicId}
        peptideName={plan.peptideName}
        canEdit={canEdit}
      />
    </div>
  );
}

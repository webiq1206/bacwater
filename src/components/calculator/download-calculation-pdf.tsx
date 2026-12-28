"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CalcResult } from "@/lib/calc";
import type { CalculationPdfRecord } from "@/components/plan/plan-pdf";

type Props = { className?: string; variant?: "brand" | "outline"; disabled?: boolean } &
  ({ result: CalcResult; record?: never } | { record: CalculationPdfRecord; result?: never });

/** Generate on demand, entirely on the visitor's device. Nothing is saved or sent
 * to an export endpoint; the original PDF engine is only loaded after a click. */
export function DownloadCalculationPdf({ className, variant = "outline", disabled, result, record }: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<{ url: string; name: string; key: string } | null>(null);
  const active = useRef(true);
  const inFlight = useRef(false);
  const urlRef = useRef<string | null>(null);
  const key = JSON.stringify(result ? [result.input, result.secondary, result.schedule] : record);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; if (urlRef.current) URL.revokeObjectURL(urlRef.current); };
  }, []);
  // Never expose a previous calculation after the inputs change.
  const currentKey = useRef(key);
  currentKey.current = key;
  const fallback = file?.key === key ? file : null;
  useEffect(() => {
    if (urlRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = null; }
    setFile(null);
    setMessage("");
  }, [key]);

  async function download() {
    if (inFlight.current || disabled || (result && result.errors.length)) return;
    inFlight.current = true;
    setBusy(true);
    setMessage("");
    try {
      const [{ pdf }, { PlanPdfDocument, CalculationPdfDocument }, { safeResultDisplay }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/components/plan/plan-pdf"),
        import("@/lib/calc/display"),
      ]);
      const generated = new Date();
      const doc = result
        ? <PlanPdfDocument result={safeResultDisplay(result)} plan={{ createdAt: generated, notes: null }}/>
        : <CalculationPdfDocument record={record!} generated={generated}/>;
      const blob = await pdf(doc).toBlob();
      if (!active.current || currentKey.current !== key) return;
      const name = result ? "BACwater-reference-guide.pdf" : "BACwater-calculation.pdf";
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setFile({ url, name, key });
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = name;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setMessage("PDF ready.");
    } catch {
      if (active.current) setMessage("Could not create the PDF. Please try again.");
    } finally {
      inFlight.current = false;
      if (active.current) setBusy(false);
    }
  }

  return <div className={className} data-calculation-pdf>
    {fallback && !disabled && !result?.errors.length ? <Button asChild variant={variant} size="lg" className="w-full"><a data-pdf-download href={fallback.url} download={fallback.name}><Download aria-hidden="true"/>Download PDF</a></Button> : <Button type="button" variant={variant} size="lg" className="w-full" onClick={download} disabled={disabled || busy || !!result?.errors.length}>
      {busy ? <Loader2 className="animate-spin" aria-hidden="true"/> : <Download aria-hidden="true"/>}
      {busy ? "Creating PDF..." : "Download PDF"}
    </Button>}
    <span role="status" className="sr-only">{message}</span>
    {!fallback && message && !busy ? <p role="alert" className="mt-2 text-sm text-destructive">{message}</p> : null}
  </div>;
}

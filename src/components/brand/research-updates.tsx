"use client";

import { useActionState, useId, useState } from "react";
import Link from "next/link";
import { subscribeToResearchUpdates } from "@/lib/research-updates-action";
import {
  clientResearchEmailMessage,
  RESEARCH_SIGNUP_IDLE,
  RESEARCH_UPDATE_COPY,
  type ResearchUpdateSource,
} from "@/lib/research-updates";
import styles from "./research-updates.module.css";

export function ResearchUpdates({ source = "homepage" }: { source?: ResearchUpdateSource }) {
  const reactId = useId();
  const emailId = `${reactId}-email`;
  const noteId = `${reactId}-note`;
  const messageId = `${reactId}-message`;
  const [state, submit, pending] = useActionState(subscribeToResearchUpdates, RESEARCH_SIGNUP_IDLE);
  const [clientMessage, setClientMessage] = useState("");
  const message = clientMessage || (pending || state.status === "idle" ? "" : state.message);
  const isError = Boolean(clientMessage) || state.status === "invalid" || state.status === "limited" || state.status === "unavailable";
  const status = pending ? "pending" : clientMessage ? "invalid" : state.status;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    const problem = clientResearchEmailMessage(String(new FormData(event.currentTarget).get("email") ?? ""));
    if (problem) {
      event.preventDefault();
      setClientMessage(problem);
      return;
    }
    setClientMessage("");
  }

  return (
    <section className={styles.band} aria-labelledby={`${reactId}-title`} data-research-updates>
      <div>
        <h2 id={`${reactId}-title`}>{RESEARCH_UPDATE_COPY.titleLead} <em>{RESEARCH_UPDATE_COPY.titleEm}</em></h2>
        <p className={styles.lede}>{RESEARCH_UPDATE_COPY.body}</p>
        <Link className={styles.privacy} href="/privacy#research-updates" prefetch={false}>{RESEARCH_UPDATE_COPY.privacy}</Link>
      </div>
      <form className={styles.form} action={submit} onSubmit={onSubmit} noValidate>
        <label className={styles.label} htmlFor={emailId}>{RESEARCH_UPDATE_COPY.label}</label>
        <div className={styles.controls}>
          <input
            id={emailId}
            className={styles.email}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={254}
            required
            placeholder={RESEARCH_UPDATE_COPY.placeholder}
            aria-invalid={isError || undefined}
            aria-describedby={`${noteId} ${messageId}`}
            data-clarity-mask="true"
          />
          <button className={styles.submit} type="submit" disabled={pending} aria-busy={pending}>
            {pending ? RESEARCH_UPDATE_COPY.pending : RESEARCH_UPDATE_COPY.button}
          </button>
        </div>
        <p id={noteId} className={styles.note}>{RESEARCH_UPDATE_COPY.note}</p>
        <p id={messageId} className={isError ? styles.error : styles.ok} role="status" aria-live="polite" data-signup-status={status}>{message}</p>
        <input type="hidden" name="source" value={source} />
        <div className={styles.trap} aria-hidden="true">
          <label>
            Leave blank
            <input name="bwc_hp" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>
      </form>
    </section>
  );
}

"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import styles from "./poll.module.css";

export type PollOption = {
  id: string;
  label: string;
};

export type Poll = {
  badge: string;
  title: string;
  subtitle: string;
  options: PollOption[];
  votesCast: string;
  endsIn: string;
  slug: string;
  open: boolean;
};

const OPTION_TONES = ["purple", "orange", "blue", "pink", "purple", "orange", "yellow", "pink", "blue", "green"];

export default function PollVoting({ poll }: { poll: Poll }) {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [pollData, setPollData] = useState<Poll>(poll);
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  const open = pollData.open;

  async function vote() {
    if (!selected || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: pollData.slug, optionId: selected, token }),
      });
      const x = await r.json();
      if (!r.ok) throw Error(x.error || "Could not submit vote");
      setPollData((old) => {
        if (!old) return old;
        const total = typeof x.total === "number" ? x.total : undefined;
        return {
          ...old,
          votesCast: total === undefined ? old.votesCast : `${total} ${total === 1 ? "vote" : "votes"}`,
        };
      });
      setSuccess(true);
      setMessage("Your vote is in. Thanks for weighing in!");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not submit vote.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.card}>
      <span className={styles.badge}>
        <span className={styles.dot} aria-hidden="true" />
        {pollData.badge}
      </span>

      <h1 className={styles.title}>{pollData.title}</h1>
      <p className={styles.subtitle}>{pollData.subtitle}</p>

      <div className={styles.options} role="radiogroup" aria-label={pollData.title}>
        {pollData.options.map((option, index) => {
          const tone = OPTION_TONES[index % OPTION_TONES.length];
          const isSelected = selected === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={success || busy}
              className={`${styles.option} ${styles[`tone_${tone}`]} ${isSelected ? styles.selected : ""}`}
              onClick={() => setSelected(option.id)}
            >
              <span className={styles.radio} aria-hidden="true" />
              <span className={styles.optionLabel}>{option.label}</span>
            </button>
          );
        })}
      </div>

      {open && !success && token ? (
        <button
          type="button"
          className={styles.voteBtn}
          disabled={!selected || busy}
          onClick={vote}
        >
          {busy ? "Submitting…" : "Cast my vote →"}
        </button>
      ) : !open ? (
        <p className={styles.message}>This poll is closed.</p>
      ) : !token && !success ? (
        <p className={styles.message}>
          To cast a vote, open the private voting link sent to your Instagram DM.
        </p>
      ) : null}

      {message ? <p className={styles.message}>{message}</p> : null}

      <p className={styles.meta}>
        {pollData.votesCast} &middot; {pollData.endsIn}
      </p>
    </div>
  );
}

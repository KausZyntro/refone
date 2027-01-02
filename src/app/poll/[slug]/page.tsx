import React, { Suspense, cache } from "react";
import type { Metadata } from "next";
import styles from "./poll.module.css";
import PollVoting, { type Poll } from "./PollVoting";

// Always render per request so the poll data is live.
export const dynamic = "force-dynamic";

const POLL_API_BASE = "https://follower-voting.vercel.app/api/polls";
const DEFAULT_POLL_SLUG = "xuMUfOmHkHnU";

const SUBTITLE =
  "To vote, follow our Instagram account and send VOTE in a DM. We’ll send you a private voting link.";

type ApiPollResponse = {
  poll?: {
    slug?: string;
    question?: string;
    description?: string;
    options?: { id: string; text: string }[];
    expiresAt?: string;
    enabled?: boolean;
    showResults?: boolean;
  };
  state?: string;
  total?: number;
  counts?: Record<string, number>;
};

function toPoll(data: ApiPollResponse, slug: string): Poll | null {
  const apiPoll = data?.poll;
  const apiOptions = apiPoll?.options;

  if (!apiPoll?.question || !Array.isArray(apiOptions) || apiOptions.length === 0) {
    return null;
  }

  const options = apiOptions
    .filter((option) => option && typeof option.id === "string" && typeof option.text === "string")
    .map((option) => ({ id: option.id, label: option.text }));

  if (options.length === 0) return null;

  const total = typeof data.total === "number" ? data.total : 0;
  let endsIn = "results are live";
  if (data.state && data.state !== "open") {
    endsIn = data.state === "closed" ? "Poll closed" : "results are live";
  }

  return {
    badge: "Live Community Poll",
    title: apiPoll.question,
    subtitle: SUBTITLE,
    options,
    votesCast: `${total} ${total === 1 ? "vote" : "votes"}`,
    endsIn,
    slug: apiPoll.slug || slug,
    open: data.state === "open",
  };
}

async function fetchPoll(slug: string): Promise<Poll | null> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(`${POLL_API_BASE}/${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      if (!res.ok) return null;
      const data = (await res.json()) as ApiPollResponse;
      const poll = toPoll(data, slug);
      if (poll) return poll;
    } catch {
      // Retry once on a network error.
    }
  }
  return null;
}

// Cached per request so metadata and the page share one API call.
const getPoll = cache(async (slug: string): Promise<Poll | null> => {
  const poll = await fetchPoll(slug);
  if (poll) return poll;
  if (slug === DEFAULT_POLL_SLUG) return null;
  return fetchPoll(DEFAULT_POLL_SLUG);
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const poll = await getPoll(slug);
  return {
    title: poll ? `${poll.title} | Refone Poll` : "Refone Poll",
    description: "Vote in the Refone community poll.",
    robots: { index: true, follow: true },
  };
}

export default async function PollPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const poll = await getPoll(slug);

  return (
    <main className={styles.page}>
      {/* Hide the site footer on poll pages only. */}
      <style>{"footer.footer { display: none !important; }"}</style>
      <div className={styles.wrap}>
        {poll ? (
          <Suspense fallback={null}>
            <PollVoting poll={poll} />
          </Suspense>
        ) : (
          <div className={styles.card}>
            <span className={styles.badge}>
              <span className={styles.dot} aria-hidden="true" />
              Live Community Poll
            </span>
            <p className={styles.subtitle}>Poll could not load. Please refresh the page.</p>
          </div>
        )}
      </div>
    </main>
  );
}

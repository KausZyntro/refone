import { NextRequest, NextResponse } from "next/server";

const VOTE_API_URL = "https://follower-voting.vercel.app/api/vote";

// Proxy the vote request to the poll API so the browser does not hit CORS.
export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const res = await fetch(VOTE_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: "Could not submit vote." }, { status: 502 });
  }
}

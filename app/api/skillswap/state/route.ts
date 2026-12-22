import { NextResponse } from "next/server";
import { getSupabase } from "@/app/lib/supabase";

type StatePayload = {
  email: string;
  profile: unknown;
  matches: unknown;
  conversations: unknown;
  activity: unknown;
};

// A member's whole working state for one account. Stored as jsonb columns so the
// shapes match the app exactly (profile, matches, conversations, activity).
export async function GET(request: Request) {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured on the server." },
      { status: 500 },
    );
  }

  const email = new URL(request.url).searchParams.get("email")?.trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ error: "An email is required." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("skillswap_state")
    .select("profile, matches, conversations, activity")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Could not load your saved data." },
      { status: 502 },
    );
  }

  return NextResponse.json({
    state: data ?? {
      profile: null,
      matches: null,
      conversations: null,
      activity: null,
    },
  });
}

export async function POST(request: Request) {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured on the server." },
      { status: 500 },
    );
  }

  let body: Partial<StatePayload>;
  try {
    body = (await request.json()) as Partial<StatePayload>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ error: "An email is required." }, { status: 400 });
  }

  const { error } = await supabase.from("skillswap_state").upsert(
    {
      email,
      profile: body.profile ?? null,
      matches: body.matches ?? null,
      conversations: body.conversations ?? null,
      activity: body.activity ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "email" },
  );

  if (error) {
    return NextResponse.json(
      { error: "Could not save your data." },
      { status: 502 },
    );
  }

  return NextResponse.json({ success: true });
}

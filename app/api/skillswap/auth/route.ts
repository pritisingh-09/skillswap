import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabase } from "@/app/lib/supabase";

type StoredUser = {
  email: string;
  name: string;
  salt: string;
  hash: string;
  color: string;
};

const AVATAR_COLORS = [
  "from-[#d7e3f5] to-[#c3d4ec]",
  "from-[#d8ecdf] to-[#c2e0cd]",
  "from-[#f3d9c8] to-[#e8c3ab]",
  "from-[#e8dcf5] to-[#d9c9ed]",
  "from-[#f6e3e6] to-[#eccfd6]",
];

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function colorFor(email: string): string {
  let sum = 0;
  for (let i = 0; i < email.length; i += 1) {
    sum = (sum + email.charCodeAt(i)) % AVATAR_COLORS.length;
  }
  return AVATAR_COLORS[sum];
}

export async function POST(request: Request) {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured on the server." },
      { status: 500 },
    );
  }

  let body: {
    action?: string;
    name?: string;
    email?: string;
    password?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const action = body.action;
  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters." },
      { status: 400 },
    );
  }

  if (action === "register") {
    if (!name) {
      return NextResponse.json(
        { error: "Please enter your name." },
        { status: 400 },
      );
    }

    const existing = await supabase
      .from("skillswap_users")
      .select("email")
      .eq("email", email)
      .maybeSingle();

    if (existing.error) {
      return NextResponse.json(
        { error: "Could not reach the account store." },
        { status: 502 },
      );
    }
    if (existing.data) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const salt = crypto.randomBytes(16).toString("hex");
    const user: StoredUser = {
      email,
      name,
      salt,
      hash: hashPassword(password, salt),
      color: colorFor(email),
    };

    const inserted = await supabase
      .from("skillswap_users")
      .insert(user)
      .select("name, email, color")
      .single();

    if (inserted.error) {
      if (inserted.error.code === "23505") {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 },
        );
      }
      return NextResponse.json(
        { error: "Could not create the account." },
        { status: 502 },
      );
    }

    return NextResponse.json({ user: inserted.data });
  }

  if (action === "login") {
    const found = await supabase
      .from("skillswap_users")
      .select("name, email, color, salt, hash")
      .eq("email", email)
      .maybeSingle();

    if (found.error) {
      return NextResponse.json(
        { error: "Could not reach the account store." },
        { status: 502 },
      );
    }

    const user = found.data as StoredUser | null;
    if (!user || !safeEqual(user.hash, hashPassword(password, user.salt))) {
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 },
      );
    }

    return NextResponse.json({
      user: { name: user.name, email: user.email, color: user.color },
    });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}

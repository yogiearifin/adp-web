import { NextRequest, NextResponse } from "next/server";
import { userMfa } from "../../utils/store";
import { generateMfaCode } from "../../utils/mfa";
import crypto from "crypto";

const SECRET = process.env.SECURE_WORD_SECRET || "default_secret";

export async function POST(req: NextRequest) {
  const { username, code } = await req.json();
  if (!username || !code) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const entry = userMfa[username];
  if (!entry) {
    return NextResponse.json({ error: "No MFA session" }, { status: 401 });
  }

  if (entry.attempts >= 3) {
    return NextResponse.json({ error: "Account locked after 3 failed attempts" }, { status: 403 });
  }

  const expected = generateMfaCode(entry.secret);

  if (code !== expected) {
    entry.attempts += 1;
    return NextResponse.json({ error: "Invalid code" }, { status: 401 });
  }

  const token = crypto
    .createHmac("sha256", SECRET)
    .update(username + Date.now())
    .digest("hex");

  delete userMfa[username]; 

  return NextResponse.json({ token });
}

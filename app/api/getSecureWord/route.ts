import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { userKeywords, userSessions } from "../../utils/store";

const SECRET = process.env.SECURE_WORD_SECRET || "default_secret";

export async function POST(req: NextRequest) {
  const { username } = await req.json();
  if (!username) {
    return NextResponse.json({ error: "Username is required" }, { status: 400 });
  }

  const now = Date.now();
  const session = userSessions[username];
  if (session && now - session.lastIssued < 10_000) {
    return NextResponse.json(
      { error: "You can only request a secure word once every 10 seconds." },
      { status: 429 }
    );
  }

  const expires = now + 60_000;
  const hmac = crypto.createHmac("sha256", SECRET).update(username + expires);
  const secureWord = hmac.digest("hex").slice(0, 12);

  userKeywords[username] = { secureWord, expires };
  userSessions[username] = { lastIssued: now, secureWord, expires };

  return NextResponse.json({ secureWord, expires });
}

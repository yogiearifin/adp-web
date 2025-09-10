import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const SECRET = process.env.SECURE_WORD_SECRET || "default_secret";

// Simple in-memory attempt tracking
// { username: { attempts: number, lockedUntil: number } }
const attempts: Record<string, { attempts: number; lockedUntil: number }> = {};

export async function POST(req: NextRequest) {
  const { username, code } = await req.json();

  if (!username || !code) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const now = Date.now();
  const userAttempts = attempts[username] || { attempts: 0, lockedUntil: 0 };

  // Check if locked
  if (userAttempts.lockedUntil > now) {
    return NextResponse.json(
      {
        error: `Account locked. Try again in ${Math.ceil(
          (userAttempts.lockedUntil - now) / 1000
        )}s.`,
      },
      { status: 423 }
    );
  }

  // ✅ Verify MFA code
  if (code !== "123456") {
    userAttempts.attempts += 1;

    if (userAttempts.attempts >= 3) {
      // lock for 1 minute (customize as needed)
      userAttempts.lockedUntil = now + 60 * 1000;
      userAttempts.attempts = 0; // reset after lock
      attempts[username] = userAttempts;
      return NextResponse.json(
        { error: "Too many failed attempts. Account locked for 1 minute." },
        { status: 423 }
      );
    }

    attempts[username] = userAttempts;
    return NextResponse.json(
      {
        error: `Invalid MFA code. Attempts left: ${3 - userAttempts.attempts}`,
      },
      { status: 401 }
    );
  }

  // ✅ If success → reset attempts
  attempts[username] = { attempts: 0, lockedUntil: 0 };

  const token = crypto
    .createHmac("sha256", SECRET)
    .update(username + Date.now())
    .digest("hex");

  return NextResponse.json({ token });
}

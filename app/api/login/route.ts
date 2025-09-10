import { NextRequest, NextResponse } from "next/server";
import { userKeywords, userMfa } from "../../utils/store";
import { generateMfaCode } from "../../utils/mfa"

const MFA_SECRET = "mfa-demo-secret"; 

export async function POST(req: NextRequest) {
  const { username, hashedPassword, secureWord } = await req.json();
  if (!username || !hashedPassword || !secureWord) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const keywordEntry = userKeywords[username];
  if (!keywordEntry || keywordEntry.secureWord !== secureWord) {
    return NextResponse.json({ error: "Invalid secure word" }, { status: 401 });
  }

  if (Date.now() > keywordEntry.expires) {
    return NextResponse.json({ error: "Secure word expired" }, { status: 401 });
  }

  delete userKeywords[username];

  const code = generateMfaCode(MFA_SECRET);
  userMfa[username] = {
    secret: MFA_SECRET,
    attempts: 0,
    lastCode: code,
    lastGeneratedAt: Date.now(),
  };

  return NextResponse.json({ mfaRequired: true });
}

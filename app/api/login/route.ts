import { NextRequest, NextResponse } from "next/server";
import { userKeywords } from "../../utils/store";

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

  return NextResponse.json({ mfaRequired: true });
}

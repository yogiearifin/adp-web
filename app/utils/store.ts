type KeywordEntry = { secureWord: string; expires: number };
type SessionEntry = { lastIssued: number; secureWord: string; expires: number };

interface MfaEntry {
  secret: string;
  attempts: number;
  lastCode: string;
  lastGeneratedAt: number;
}

interface GlobalStore {
  userKeywords: Record<string, KeywordEntry>;
  userSessions: Record<string, SessionEntry>;
  userMfa: Record<string, MfaEntry>;
}

const g = globalThis as typeof globalThis & GlobalStore;

export const userKeywords: Record<string, KeywordEntry> =
  g.userKeywords ?? (g.userKeywords = {});

export const userSessions: Record<string, SessionEntry> =
  g.userSessions ?? (g.userSessions = {});

export const userMfa: Record<string, MfaEntry> =
  g.userMfa ?? (g.userMfa = {});

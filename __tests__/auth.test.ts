import { NextRequest } from "next/server";
import { POST as getSecureWord } from "../app/api/getSecureWord/route";
import { POST as login } from "../app/api/login/route";
import { POST as verifyMfa } from "../app/api/verifyMfa/route";
import { userKeywords, userSessions } from "../app/utils/store";

describe("Auth API", () => {
  const username = "testuser";
  const password = "hashedpassword";

  beforeEach(() => {
    for (const key of Object.keys(userKeywords)) delete userKeywords[key];
    for (const key of Object.keys(userSessions)) delete userSessions[key];
  });

  function mockRequest(body: unknown): NextRequest {
    return {
      json: async () => body,
    } as unknown as NextRequest;
  }

  it("should return a secure word", async () => {
    const req = mockRequest({ username });
    const res = await getSecureWord(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(typeof data.secureWord).toBe("string");
    expect(data.secureWord.length).toBe(12);
    expect(data.expires).toBeGreaterThan(Date.now());
  });

  it("should reject login with missing fields", async () => {
    const req = mockRequest({ username });
    const res = await login(req);
    expect(res.status).toBe(400);
  });

  it("should reject login with invalid secure word", async () => {
    const req = mockRequest({
      username,
      hashedPassword: password,
      secureWord: "wrong",
    });
    const res = await login(req);
    expect(res.status).toBe(401);
  });

  it("should allow login with valid secure word and require MFA", async () => {
    const req1 = mockRequest({ username });
    const res1 = await getSecureWord(req1);
    const { secureWord } = await res1.json();

    const req2 = mockRequest({
      username,
      hashedPassword: password,
      secureWord,
    });
    const res2 = await login(req2);
    const data2 = await res2.json();

    expect(res2.status).toBe(200);
    expect(data2.mfaRequired).toBe(true);
  });

  it("should reject MFA with wrong code", async () => {
    const req = mockRequest({ username, code: "000000" });
    const res = await verifyMfa(req);
    expect(res.status).toBe(401);
  });

  it("should succeed MFA with correct code", async () => {
    const req = mockRequest({ username, code: "123456" });
    const res = await verifyMfa(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(typeof data.token).toBe("string");
    expect(data.token).not.toHaveLength(0);
  });
});

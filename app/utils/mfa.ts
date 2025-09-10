import crypto from "crypto";

export function generateMfaCode(secret: string, timeStep = 30): string {
  const counter = Math.floor(Date.now() / 1000 / timeStep);
  const hmac = crypto.createHmac("sha1", secret).update(String(counter)).digest("hex");
  return (parseInt(hmac.slice(-6), 16) % 1_000_000).toString().padStart(6, "0");
}

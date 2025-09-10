"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const Login = () => {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [secureWord, setSecureWord] = useState("");
  const [expires, setExpires] = useState<number | null>(null);
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [authChecked, setAuthChecked] = useState(false);
  const router = useRouter();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        router.replace("/");
        return;
      }
      setAuthChecked(true);
    }
  }, [router]);

  useEffect(() => {
    if (expires) {
      const interval = setInterval(() => {
        const secondsLeft = Math.max(
          0,
          Math.floor((expires - Date.now()) / 1000)
        );
        setCountdown(secondsLeft);
        if (secondsLeft <= 0) {
          setSecureWord("");
          setExpires(null);
          setStep(1);
          clearInterval(interval);
        }
      }, 500);
      return () => clearInterval(interval);
    }
  }, [expires]);

  const handleUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSecureWord("");
    setExpires(null);
    try {
      const res = await fetch("/api/getSecureWord", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await res.json();
      if (res.ok) {
        setSecureWord(data.secureWord);
        setExpires(data.expires);
        setCountdown(
          Math.max(0, Math.floor((data.expires - Date.now()) / 1000))
        );
        setStep(2);
      } else {
        setError(data.error || "Failed to get secure word");
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  async function hashPassword(pw: string) {
    const encoder = new TextEncoder();
    const data = encoder.encode(pw);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const hashed = await hashPassword(password);

      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, hashedPassword: hashed, secureWord }),
      });
      const data = await res.json();

      if (res.ok && data.mfaRequired) {
        setStep(4);
      } else if (res.ok && data.token) {
        localStorage.setItem("token", data.token);
        router.push("/");
      } else {
        setError(data.error || "Login failed");
      }
    } catch {
      setError("Failed to login");
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/verifyMfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, code: mfaCode }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem("token", data.token);
        window.dispatchEvent(new Event("auth"));
        setStep(5);
        setTimeout(() => {
          router.push("/dashboard");
        }, 3000);
      } else if (res.status === 423) {
        setError(data.error || "Account locked. Try later.");
        return;
      } else {
        setError(data.error || "MFA failed");
      }
    } catch {
      setError("Failed to verify MFA");
    } finally {
      setLoading(false);
    }
  };

  if (!authChecked) return null;

  return (
    <div className="flex items-center justify-center min-h-screen">
      <form
        className="flex flex-col gap-4 p-6 rounded-lg shadow-md bg-white w-80"
        onSubmit={
          step === 1
            ? handleUsernameSubmit
            : step === 3
            ? handlePasswordSubmit
            : step === 4
            ? handleMfaSubmit
            : (e) => e.preventDefault()
        }
      >
        <h1 className="text-xl font-semibold text-black">Login</h1>
        {step === 1 && (
          <>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="border p-2 rounded text-black"
              required
            />
            <button
              type="submit"
              className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
              disabled={loading}
            >
              {loading ? "Loading..." : "Get Secure Word"}
            </button>
          </>
        )}
        {error && <div className="text-red-500 text-sm">{error}</div>}
        {step === 2 && secureWord && (
          <>
            <div className="text-green-600 text-sm break-all">
              Secure Word: {secureWord}
            </div>
            <button
              type="button"
              className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition mt-2"
              onClick={() => setStep(3)}
            >
              Next
            </button>
          </>
        )}
        {step === 3 && (
          <>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border p-2 rounded text-black"
              required
            />
            <button
              type="submit"
              className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
              disabled={loading}
            >
              {loading ? "Loading..." : "Submit"}
            </button>
          </>
        )}
        {step === 4 && (
          <>
            <div className="flex justify-center gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <input
                  key={i}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={mfaCode[i] || ""}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/, "");
                    const newCode =
                      mfaCode.substring(0, i) + val + mfaCode.substring(i + 1);
                    setMfaCode(newCode);
                    if (
                      val &&
                      e.target.nextElementSibling instanceof HTMLInputElement
                    ) {
                      e.target.nextElementSibling.focus();
                    }
                  }}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Backspace" &&
                      !mfaCode[i] &&
                      e.currentTarget.previousElementSibling instanceof
                        HTMLInputElement
                    ) {
                      e.currentTarget.previousElementSibling.focus();
                    }
                  }}
                  className="w-10 h-12 text-center border rounded text-black text-lg"
                />
              ))}
            </div>
            <div className="text-gray-500 text-xs text-center mt-2">
              For testing, use <strong>123456</strong>
            </div>
            <button
              type="submit"
              className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition mt-4"
              disabled={loading}
            >
              {loading ? "Verifying..." : "Verify MFA"}
            </button>
          </>
        )}
        {mounted && step >= 2 && step !== 5 && (
          <>
            {countdown > 0 && (
              <div className="text-yellow-600 text-xs mt-2">
                Secure word will expire in {countdown} seconds.
              </div>
            )}
          </>
        )}
        {step === 5 && (
          <div className="text-green-600 text-center font-semibold">
            ✅ Login successful! Redirecting...
          </div>
        )}
      </form>
    </div>
  );
};

export default Login;

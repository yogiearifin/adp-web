"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const Login = () => {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [secureWord, setSecureWord] = useState("");
  const [expires, setExpires] = useState<number | null>(null);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [countdown, setCountdown] = useState(0);
  const router = useRouter();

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
        router.push("/");
      } else {
        setError(data.error || "MFA failed");
      }
    } catch {
      setError("Failed to verify MFA");
    } finally {
      setLoading(false);
    }
  };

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
            <div className="text-yellow-600 text-xs">
              Secure word will expire in {countdown} seconds.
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
            <input
              type="text"
              placeholder="MFA Code (6 digits)"
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              className="border p-2 rounded text-black"
              required
              maxLength={6}
            />
            <button
              type="submit"
              className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
              disabled={loading}
            >
              {loading ? "Verifying..." : "Verify MFA"}
            </button>
          </>
        )}
      </form>
    </div>
  );
};

export default Login;

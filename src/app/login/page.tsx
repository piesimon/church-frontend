"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Account = {
  name: string;
  email: string;
  salt: string;
  passwordHash: string;
  role: string;
};

const KEY = "grace_church_accounts_v1";

function getAccounts(): Account[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function toHex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hashPassword(password: string, salt: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const result = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations: 100000,
      hash: "SHA-256",
    },
    key,
    256
  );

  return toHex(result);
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();

    if (mode === "register") {
      if (name.trim().length < 2) {
        setError("Please enter your full name.");
        return;
      }

      if (password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      const accounts = getAccounts();

      if (accounts.some((account) => account.email === normalizedEmail)) {
        setError("An account with this email already exists.");
        return;
      }

      const salt = toHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
      const passwordHash = await hashPassword(password, salt);

      accounts.push({
        name: name.trim(),
        email: normalizedEmail,
        salt,
        passwordHash,
        role: "Member",
      });

      localStorage.setItem(KEY, JSON.stringify(accounts));
      setSuccess("Account created. You can now sign in.");
      setMode("login");
      setPassword("");
      setConfirmPassword("");
      return;
    }

    const account = getAccounts().find(
      (item) => item.email === normalizedEmail
    );

    if (!account) {
      setError("Account not found. Please create an account first.");
      return;
    }

    const enteredHash = await hashPassword(password, account.salt);

    if (enteredHash !== account.passwordHash) {
      setError("Incorrect password.");
      return;
    }

    localStorage.setItem("church_demo_user", account.email);
    localStorage.setItem("church_demo_role", account.role);
    localStorage.setItem("church_demo_name", account.name);

    router.push("/");
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div
          className="brand"
          style={{ color: "#17243a", padding: 0 }}
        >
          <span className="brand-mark">✦</span>
          <span>
            Grace Church
            <br />
            <small style={{ fontSize: 10, fontWeight: 400, color: "#8792a3" }}>
              MANAGEMENT PORTAL
            </small>
          </span>
        </div>

        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>

        <p>
          {mode === "login"
            ? "Sign in to access your church account."
            : "Join the Grace Church community."}
        </p>

        {mode === "register" && (
          <label className="form-field">
            Full name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
            />
          </label>
        )}

        <label className="form-field">
          Email address
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>

        <label className="form-field">
          Password
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
          />
        </label>

        {mode === "register" && (
          <label className="form-field">
            Confirm password
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Enter password again"
            />
          </label>
        )}

        {error && <div className="notice">{error}</div>}
        {success && <div className="notice">{success}</div>}

        <button className="btn" style={{ width: "100%", marginTop: 20 }}>
          {mode === "login" ? "Sign in" : "Create account"}
        </button>

        <p style={{ textAlign: "center", marginTop: 20 }}>
          {mode === "login"
            ? "New to Grace Church?"
            : "Already have an account?"}
          {" "}
          <button
            type="button"
            className="btn secondary small"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
              setSuccess("");
            }}
          >
            {mode === "login" ? "Create account" : "Sign in"}
          </button>
        </p>

        <div className="notice">
          Prototype accounts are saved only in this browser. Do not use real
          passwords or sensitive information. Secure shared authentication
          will be added with a backend.
        </div>
      </form>
    </main>
  );
}

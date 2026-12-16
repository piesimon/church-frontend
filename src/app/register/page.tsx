"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Account = {
  name: string;
  email: string;
  salt: string;
  passwordHash: string;
  role: string;
};

type Invitation = {
  id: string;
  name: string;
  email: string;
  token: string;
  created: string;
  expires: string;
  used?: boolean;
};

const ACCOUNT_KEY = "grace_church_accounts_v1";
const INVITATION_KEY = "grace_church_invitations_v1";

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

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const invitations: Invitation[] = JSON.parse(
        localStorage.getItem(INVITATION_KEY) || "[]"
      );

      const found = invitations.find(
        (item) =>
          item.token === token &&
          !item.used &&
          new Date(item.expires).getTime() > Date.now()
      );

      setInvitation(found || null);
    } catch {
      setInvitation(null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!invitation) {
      setError("This invitation is invalid, expired, or already used.");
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

    try {
      const accounts: Account[] = JSON.parse(
        localStorage.getItem(ACCOUNT_KEY) || "[]"
      );

      if (
        accounts.some(
          (account) => account.email === invitation.email.toLowerCase()
        )
      ) {
        setError("An account with this email already exists.");
        return;
      }

      const salt = toHex(
        crypto.getRandomValues(new Uint8Array(16)).buffer
      );

      const passwordHash = await hashPassword(password, salt);

      accounts.push({
        name: invitation.name,
        email: invitation.email.toLowerCase(),
        salt,
        passwordHash,
        role: "Member",
      });

      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(accounts));

      const invitations: Invitation[] = JSON.parse(
        localStorage.getItem(INVITATION_KEY) || "[]"
      );

      localStorage.setItem(
        INVITATION_KEY,
        JSON.stringify(
          invitations.map((item) =>
            item.token === token ? { ...item, used: true } : item
          )
        )
      );

      localStorage.setItem(
        "church_demo_user",
        invitation.email.toLowerCase()
      );
      localStorage.setItem("church_demo_role", "Member");
      localStorage.setItem("church_demo_name", invitation.name);

      router.push("/");
    } catch {
      setError("Registration failed. Please try again.");
    }
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="brand" style={{ color: "#17243a", padding: 0 }}>
          <span className="brand-mark">✦</span>
          <span>
            Grace Church
            <br />
            <small
              style={{
                fontSize: 10,
                fontWeight: 400,
                color: "#8792a3",
              }}
            >
              MANAGEMENT PORTAL
            </small>
          </span>
        </div>

        <h1>Join Grace Church</h1>

        {loading ? (
          <p>Checking your invitation...</p>
        ) : !invitation ? (
          <div className="notice">
            This invitation is invalid, expired, or already used.
            Please contact your church administrator.
          </div>
        ) : (
          <>
            <p>Complete your account registration.</p>

            <label className="form-field">
              Full name
              <input value={invitation.name} readOnly />
            </label>

            <label className="form-field">
              Email address
              <input value={invitation.email} readOnly />
            </label>

            <label className="form-field">
              Create password
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </label>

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

            {error && <div className="notice">{error}</div>}

            <button
              className="btn"
              style={{ width: "100%", marginTop: 20 }}
            >
              Complete registration
            </button>
          </>
        )}

        <div className="notice" style={{ marginTop: 20 }}>
          Prototype only: invitations and accounts are stored in this
          browser. Do not use real passwords or sensitive information.
        </div>
      </form>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <main className="login-page">
          Loading registration...
        </main>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}

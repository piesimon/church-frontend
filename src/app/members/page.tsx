"use client";

import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import { getMembers, saveMembers, makeId, type Member } from "../lib/storage";

type Invitation = {
  id: string;
  name: string;
  email: string;
  token: string;
  created: string;
  expires: string;
};

const blank = {
  name: "",
  email: "",
  phone: "",
  ministry: "General",
  status: "Active",
};

const INVITE_KEY = "grace_church_invitations_v1";

function getInvitations(): Invitation[] {
  try {
    return JSON.parse(localStorage.getItem(INVITE_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function MembersPage() {
  const [items, setItems] = useState<Member[]>([]);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState(blank);
  const [show, setShow] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [inviteLink, setInviteLink] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setItems(getMembers());
    setInvitations(getInvitations());
  }, []);

  function persist(next: Member[]) {
    setItems(next);
    saveMembers(next);
  }

  const filtered = useMemo(
    () =>
      items.filter((m) =>
        `${m.name} ${m.email} ${m.phone}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [items, query]
  );

  function add(e: React.FormEvent) {
    e.preventDefault();
    persist([
      ...items,
      {
        ...form,
        id: makeId(),
        joined: new Date().toISOString().slice(0, 10),
      },
    ]);
    setForm(blank);
    setShow(false);
  }

  function remove(id: string) {
    if (confirm("Delete this member record?")) {
      persist(items.filter((m) => m.id !== id));
    }
  }

  function createInvitation(e: React.FormEvent) {
    e.preventDefault();

    const email = inviteEmail.trim().toLowerCase();

    if (!inviteName.trim() || !email) return;

    if (items.some((m) => m.email.toLowerCase() === email)) {
      setNotice("This email already belongs to a registered member.");
      return;
    }

    const token = crypto.randomUUID();
    const now = new Date();
    const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const invitation: Invitation = {
      id: makeId(),
      name: inviteName.trim(),
      email,
      token,
      created: now.toISOString(),
      expires: expires.toISOString(),
    };

    const next = [...invitations, invitation];
    localStorage.setItem(INVITE_KEY, JSON.stringify(next));
    setInvitations(next);

    const link = `${window.location.origin}/register?token=${token}`;
    setInviteLink(link);
    setNotice("Invitation created. Share the link with the invited person.");
    setInviteName("");
    setInviteEmail("");
  }

  async function copyLink() {
    if (!inviteLink) return;

    try {
      await navigator.clipboard.writeText(inviteLink);
      setNotice("Invitation link copied successfully.");
    } catch {
      setNotice("Copy failed. Select and copy the link manually.");
    }
  }

  function shareWhatsApp(invite: Invitation) {
    const link = `${window.location.origin}/register?token=${invite.token}`;
    const message = `Hello ${invite.name}, you are invited to join Grace Church. Register here: ${link}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <AppShell title="Members">
      <div className="page-heading">
        <div>
          <div className="eyebrow">PEOPLE</div>
          <h1>Church members</h1>
          <div className="muted">
            Register, invite and manage your church community.
          </div>
        </div>
        <button className="btn" onClick={() => setShow(!show)}>
          + Add member
        </button>
      </div>

      <div className="panel" style={{ marginBottom: 18 }}>
        <h2>Invite a new member</h2>
        <p className="muted">
          Generate a registration invitation link to share with someone.
        </p>

        <form onSubmit={createInvitation}>
          <div className="form-grid">
            <label className="form-field">
              Full name
              <input
                required
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="Member's full name"
              />
            </label>

            <label className="form-field">
              Email address
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="member@example.com"
              />
            </label>
          </div>

          <div className="form-actions">
            <button className="btn">Generate invitation link</button>
          </div>
        </form>

        {inviteLink && (
          <div className="notice" style={{ marginTop: 15 }}>
            <strong>Invitation link</strong>
            <p style={{ overflowWrap: "anywhere" }}>{inviteLink}</p>
            <button
              type="button"
              className="btn secondary small"
              onClick={copyLink}
            >
              Copy link
            </button>
          </div>
        )}

        {notice && <p className="muted">{notice}</p>}
      </div>

      {show && (
        <form
          className="panel"
          onSubmit={add}
          style={{ marginBottom: 18 }}
        >
          <h2>New member</h2>
          <div className="form-grid">
            {(
              [
                ["name", "Full name"],
                ["email", "Email address"],
                ["phone", "Phone number"],
              ] as const
            ).map(([k, label]) => (
              <label className="form-field" key={k}>
                {label}
                <input
                  required={k === "name"}
                  type={k === "email" ? "email" : "text"}
                  value={form[k]}
                  onChange={(e) =>
                    setForm({ ...form, [k]: e.target.value })
                  }
                />
              </label>
            ))}

            <label className="form-field">
              Ministry
              <select
                value={form.ministry}
                onChange={(e) =>
                  setForm({ ...form, ministry: e.target.value })
                }
              >
                {[
                  "General",
                  "Choir",
                  "Youth",
                  "Children",
                  "Ushering",
                  "Prayer",
                  "Other",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <label className="form-field">
              Status
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </label>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn secondary"
              onClick={() => setShow(false)}
            >
              Cancel
            </button>
            <button className="btn">Save member</button>
          </div>
        </form>
      )}

      <div className="panel" style={{ marginBottom: 18 }}>
        <h2>Invitation history</h2>
        {invitations.length === 0 ? (
          <p className="muted">No invitations generated yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Expires</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {invitations.map((invite) => (
                  <tr key={invite.id}>
                    <td>{invite.name}</td>
                    <td>{invite.email}</td>
                    <td>{new Date(invite.expires).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn secondary small"
                        onClick={() => shareWhatsApp(invite)}
                      >
                        Share WhatsApp
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <div className="toolbar">
          <input
            className="field"
            placeholder="Search members..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span className="muted" style={{ alignSelf: "center" }}>
            {filtered.length} member(s)
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Ministry</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="person">
                      <span className="avatar">
                        {m.name.slice(0, 1).toUpperCase()}
                      </span>
                      {m.name}
                    </div>
                  </td>
                  <td>
                    {m.email}
                    <br />
                    {m.phone}
                  </td>
                  <td>{m.ministry}</td>
                  <td>{m.joined}</td>
                  <td>
                    <span
                      className={`badge ${
                        m.status === "Active" ? "" : "inactive"
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn danger small"
                      onClick={() => remove(m.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!filtered.length && (
            <div className="empty">
              No members found. Add a member to get started.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

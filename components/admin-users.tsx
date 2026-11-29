"use client";

import { ChevronRight, KeyRound, Search, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type ManagedUser = {
  credentialLogin: string | null;
  disabled: boolean;
  displayName: string | null;
  email: string;
  id: string;
  isAdmin: boolean;
};

function LoginField() {
  return (
    <label>
      Gebruikersnaam
      <input autoComplete="off" maxLength={64} name="credentialLogin" pattern="[A-Za-z0-9][A-Za-z0-9._\-]{0,63}" required />
    </label>
  );
}

function TemporaryPasswordField() {
  return (
    <label>
      Tijdelijk wachtwoord
      <input autoComplete="new-password" maxLength={128} minLength={8} name="password" required type="password" />
    </label>
  );
}

export function AdminUsers({ currentUserId, hasCursor, nextCursor, query, users }: {
  currentUserId: string;
  hasCursor: boolean;
  nextCursor: string | null;
  query: string;
  users: ManagedUser[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  function toggleEditor(id: string) {
    setStatus("");
    setEditing((current) => current === id ? null : id);
  }

  async function save(event: FormEvent<HTMLFormElement>, user?: ManagedUser) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const path = user ? `/api/admin/users/${encodeURIComponent(user.id)}/password` : "/api/admin/users";
    const errorMessage = user ? "Wachtwoord kon niet worden ingesteld" : "Gebruiker kon niet worden toegevoegd";

    setBusy(true);
    setStatus("");
    try {
      const response = await fetch(path, {
        method: user ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setStatus(result?.error ?? errorMessage);
        return;
      }
      form.reset();
      setEditing(null);
      setStatus(user ? `Tijdelijk wachtwoord ingesteld voor ${user.displayName ?? user.email}` : "Gebruiker toegevoegd");
      router.refresh();
    } catch {
      setStatus(errorMessage);
    } finally {
      setBusy(false);
    }
  }

  const searchParams = new URLSearchParams(query ? { userQuery: query } : {});
  const firstPage = `/admin?${searchParams}#users`;
  if (nextCursor) searchParams.set("userCursor", nextCursor);

  return (
    <div className="admin-users">
      <form action="/admin#users" className="admin-user-search">
        <label>
          Gebruikers zoeken
          <input defaultValue={query} maxLength={120} name="userQuery" type="search" />
        </label>
        <button aria-label="Zoeken" className="outline-button" title="Zoeken" type="submit"><Search size={18} /></button>
      </form>
      <button aria-expanded={editing === "new"} className="outline-button" disabled={busy} onClick={() => toggleEditor("new")} type="button">
        {editing === "new" ? <X size={16} /> : <UserPlus size={16} />}
        {editing === "new" ? "Annuleren" : "Gebruiker toevoegen"}
      </button>
      {editing === "new" ? (
        <form className="account-form" method="post" onSubmit={save}>
          <label>Naam<input autoComplete="off" maxLength={120} name="displayName" /></label>
          <label>E-mailadres<input autoComplete="off" maxLength={254} name="email" required type="email" /></label>
          <LoginField />
          <TemporaryPasswordField />
          <button className="primary-button" disabled={busy} type="submit">Gebruiker opslaan</button>
        </form>
      ) : null}
      <div className="admin-table">
        {users.length === 0 ? <p className="account-muted">Geen gebruikers gevonden.</p> : null}
        {users.map((user) => (
          <div className="admin-user-entry" key={user.id}>
            <div className="admin-user-row">
              <span className="admin-report-main">
                <strong>{user.displayName ?? user.email}</strong>
                {user.displayName ? <small>{user.email}</small> : null}
                {user.credentialLogin ? <small>{user.credentialLogin}</small> : <small>Loginlink</small>}
              </span>
              <span className="status-pill">{user.disabled ? "uitgeschakeld" : user.isAdmin ? "admin" : "actief"}</span>
              {user.id === currentUserId && user.credentialLogin ? (
                <Link aria-label="Mijn wachtwoord wijzigen" className="outline-button admin-user-icon" href="/account#password" title="Mijn wachtwoord wijzigen">
                  <KeyRound size={16} />
                </Link>
              ) : (
                <button
                  aria-expanded={editing === user.id}
                  aria-label={editing === user.id ? "Annuleren" : `Wachtwoord instellen voor ${user.displayName ?? user.email}`}
                  className="outline-button admin-user-icon"
                  disabled={busy}
                  onClick={() => toggleEditor(user.id)}
                  title={editing === user.id ? "Annuleren" : "Wachtwoord instellen"}
                  type="button"
                >
                  {editing === user.id ? <X size={16} /> : <KeyRound size={16} />}
                </button>
              )}
            </div>
            {editing === user.id ? (
              <form className="account-form" method="post" onSubmit={(event) => save(event, user)}>
                {user.credentialLogin ? null : <LoginField />}
                <TemporaryPasswordField />
                <button className="primary-button" disabled={busy} type="submit">Wachtwoord instellen</button>
              </form>
            ) : null}
          </div>
        ))}
      </div>
      {hasCursor || nextCursor ? (
        <nav aria-label="Gebruikerspagina's" className="admin-import-summary">
          {hasCursor ? <Link className="outline-button" href={firstPage}>Eerste pagina</Link> : null}
          {nextCursor ? <Link className="outline-button" href={`/admin?${searchParams}#users`}>Volgende <ChevronRight size={16} /></Link> : null}
        </nav>
      ) : null}
      <p className="account-status" role="status">{status}</p>
    </div>
  );
}

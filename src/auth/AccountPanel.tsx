import { useState, type FormEvent } from "react";
import { navigate } from "../route";
import { useAuthStore } from "./store";
import { useUserDataStore } from "./userData";

/** Account / sign-in content shown inside SideNav's Account flyout. */
export default function AccountPanel({ onNavigate }: { onNavigate?: () => void } = {}) {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const googleEnabled = useAuthStore((s) => s.googleEnabled);
  const authError = useAuthStore((s) => s.authError);
  const sendMagicLink = useAuthStore((s) => s.sendMagicLink);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const signOut = useAuthStore((s) => s.signOut);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);
  const clearError = useAuthStore((s) => s.clearError);
  const favCount = useUserDataStore((s) => s.favourites.length);
  const alertsActive = useUserDataStore((s) => s.newsSub !== null && s.newsSub.cadence !== "off");

  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const error = localError ?? authError;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();
    setBusy(true);
    const trimmed = email.trim();
    const res = await sendMagicLink(trimmed);
    setBusy(false);
    if (res.error) {
      setLocalError(res.error);
    } else {
      setSentTo(trimmed);
    }
  };

  const onGoogle = async () => {
    setLocalError(null);
    clearError();
    setBusy(true);
    const res = await signInWithGoogle();
    setBusy(false);
    if (res.error) setLocalError(res.error);
  };

  const onSignOut = async () => {
    setLocalError(null);
    setConfirmDelete(false);
    setBusy(true);
    await signOut();
    setBusy(false);
  };

  const onDelete = async () => {
    setLocalError(null);
    setBusy(true);
    const res = await deleteAccount();
    setBusy(false);
    if (res.error) {
      setLocalError(res.error);
    } else {
      setConfirmDelete(false);
    }
  };

  if (status === "loading") {
    return <p className="account-copy muted">Checking session…</p>;
  }

  if (status === "signed_in" && user) {
    return (
      <div className="account-panel">
        <div className="account-identity">
          <span className="account-kicker muted">Signed in as</span>
          <span className="account-email">{user.email ?? "Account"}</span>
        </div>
        <p className="account-copy muted">
          {favCount} saved · news alerts {alertsActive ? "on" : "off"} · globe settings sync automatically.
        </p>
        <button
          type="button"
          className="account-btn primary"
          onClick={() => {
            navigate("account");
            onNavigate?.();
          }}
        >
          Your account &amp; favourites
        </button>
        {error && (
          <p className="account-error" role="alert">
            {error}
          </p>
        )}
        <button type="button" className="account-btn" onClick={onSignOut} disabled={busy}>
          Sign out
        </button>
        <div className="account-danger">
          {!confirmDelete ? (
            <button
              type="button"
              className="account-link danger"
              onClick={() => {
                setLocalError(null);
                setConfirmDelete(true);
              }}
              disabled={busy}
            >
              Delete account
            </button>
          ) : (
            <div className="account-confirm">
              <p className="muted">Permanently delete your account and all saved data? This cannot be undone.</p>
              <div className="account-confirm-actions">
                <button type="button" className="account-btn danger" onClick={onDelete} disabled={busy}>
                  {busy ? "Deleting…" : "Yes, delete"}
                </button>
                <button
                  type="button"
                  className="account-btn"
                  onClick={() => setConfirmDelete(false)}
                  disabled={busy}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (sentTo) {
    return (
      <div className="account-panel">
        <p className="account-copy">
          Sign-in link sent to <strong>{sentTo}</strong>. Open the email to finish signing in.
        </p>
        <button
          type="button"
          className="account-link"
          onClick={() => {
            setSentTo(null);
            setLocalError(null);
          }}
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <div className="account-panel">
      <p className="account-copy muted">
        Optional. Ancestor Atlas is free without an account; sign in with a link sent to your email to unlock saved
        favourites and news alerts as they arrive.
      </p>
      {error && (
        <p className="account-error" role="alert">
          {error}
        </p>
      )}
      <form className="account-form" onSubmit={onSubmit}>
        <label className="account-label" htmlFor="account-email">
          Email address
        </label>
        <input
          id="account-email"
          className="account-input"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={busy}
          required
        />
        <button type="submit" className="account-btn primary" disabled={busy || !email.trim()}>
          {busy ? "Sending link…" : "Send sign-in link"}
        </button>
      </form>
      {googleEnabled && (
        <>
          <div className="account-divider muted">
            <span>or</span>
          </div>
          <button type="button" className="account-btn" onClick={onGoogle} disabled={busy}>
            Continue with Google
          </button>
        </>
      )}
    </div>
  );
}

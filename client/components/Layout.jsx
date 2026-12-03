import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useSession } from "../src/session";

export default function Layout() {
  const { user, token, signout, error } = useSession();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    try {
      await signout();
    } finally {
      setBusy(false);
    }
  }

  return (
    <header className="site-header">
      <h1><span className="monogram">DM</span> My Portfolio</h1>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/about">About Me</NavLink>
        <NavLink to="/projects">Projects</NavLink>
        <NavLink to="/education">Education</NavLink>
        <NavLink to="/services">Services</NavLink>
        <NavLink to="/contact">Contact Me</NavLink>
      </nav>
      <div className="account">
        {user ? <>
          <span>{user.name} · <strong>{user.role}</strong></span>
          <button type="button" onClick={logout} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</button>
        </> : token ? <span role="status">Checking your session…</span> : <>
          <NavLink to="/signin">Sign in</NavLink>
          <NavLink to="/signup">Sign up</NavLink>
        </>}
        {error && <p role="alert">{error}</p>}
      </div>
    </header>
  );
}

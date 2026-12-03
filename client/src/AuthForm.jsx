import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { api } from "./api";
import { useSession } from "./session";

export default function AuthForm({ signup = false }) {
  const { signin, user } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const action = signup ? "Sign up" : "Sign in";

  if (user) return <Navigate to="/projects" replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (signup && !values.name.trim()) return setError("Enter your name.");
    if (signup && new TextEncoder().encode(values.password).length > 72) {
      return setError("Use a password of at most 72 UTF-8 bytes.");
    }
    setBusy(true);
    try {
      if (signup) {
        await api("/auth/signup", { method: "POST", body: values });
        navigate("/signin", { replace: true, state: { registered: true } });
      } else {
        await signin({ email: values.email, password: values.password });
        navigate("/projects", { replace: true });
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const change = event => {
    const { name, value } = event.target;
    setValues(current => ({ ...current, [name]: value }));
  };

  return (
    <main>
      <h2>{action}</h2>
      {location.state?.registered && <p role="status">Account created. Sign in with your new account.</p>}
      <form className="portfolio-form panel" onSubmit={submit}>
        {signup && <label>Full name
          <input name="name" autoComplete="name" value={values.name} onChange={change} maxLength={100} required />
        </label>}
        <label>Email
          <input type="email" name="email" autoComplete="username" value={values.email} onChange={change} maxLength={254} required />
        </label>
        <label>Password
          <input type="password" name="password" autoComplete={signup ? "new-password" : "current-password"}
            value={values.password} onChange={change} minLength={signup ? 8 : undefined} required />
        </label>
        {signup && <small>Use at least 8 characters.</small>}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>{busy ? "Please wait…" : action}</button>
      </form>
      <p>{signup ? <Link to="/signin">Already registered? Sign in</Link> : <Link to="/signup">Create an account</Link>}</p>
    </main>
  );
}

import { useEffect, useState } from "react";
import { api } from "./api";
import { SessionContext } from "./session";

const storageKey = "portfolio.session";

export default function SessionProvider({ children }) {
  const [session, setSession] = useState(() => ({
    token: sessionStorage.getItem(storageKey), user: null
  }));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session.token || session.user) return;
    const controller = new AbortController();
    const token = session.token;
    api("/auth/me", { token, signal: controller.signal }).then(({ user }) => {
      setSession(current => current.token === token ? { token, user } : current);
    }).catch(error => {
      if (error.name === "AbortError" || sessionStorage.getItem(storageKey) !== token) return;
      sessionStorage.removeItem(storageKey);
      setSession({ token: null, user: null });
      setError(error.message);
    });
    return () => controller.abort();
  }, [session.token, session.user]);

  async function signin(values) {
    const result = await api("/auth/signin", { method: "POST", body: values });
    sessionStorage.setItem(storageKey, result.token);
    setSession(result);
    setError("");
  }

  async function signout() {
    try {
      if (session.token) await api("/auth/signout", { method: "POST", token: session.token });
    } catch (error) {
      if (error.status !== 401) {
        setError(error.message);
        return;
      }
    }
    sessionStorage.removeItem(storageKey);
    setSession({ token: null, user: null });
    setError("");
  }

  return (
    <SessionContext.Provider value={{ ...session, signin, signout, error }}>
      {children}
    </SessionContext.Provider>
  );
}

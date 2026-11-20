import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api";
import { useSession } from "./session";

const fieldValue = (record, field) => field.type === "date"
  ? (record?.[field.name] ?? "").slice(0, 10)
  : record?.[field.name] ?? "";

export default function Records({ collection, label, fields, privateRead = false, renderRecord }) {
  const { token, user } = useSession();
  const admin = user?.role === "Admin";
  const path = "/" + collection;
  const readToken = privateRead && user ? token : null;
  const canRead = !privateRead || Boolean(readToken);
  const [query, setQuery] = useState({ records: [], loading: true, error: "" });
  const [revision, setRevision] = useState(0);
  const [editor, setEditor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({});
  const editorRef = useRef(null);

  useEffect(() => {
    if (!canRead) return;
    const controller = new AbortController();
    api(path, { token: readToken, signal: controller.signal }).then(records => {
      setQuery({ records, loading: false, error: "" });
    }).catch(error => {
      if (error.name !== "AbortError") setQuery({ records: [], loading: false, error: error.message });
    });
    return () => controller.abort();
  }, [path, canRead, readToken, revision]);

  function edit(record) {
    setEditor({
      id: record?._id,
      values: Object.fromEntries(fields.map(field => [field.name, fieldValue(record, field)]))
    });
    setFeedback({});
  }

  const editorKey = editor ? editor.id ?? "new" : null;
  useEffect(() => {
    if (editorKey) editorRef.current?.querySelector("input")?.focus();
  }, [editorKey]);

  async function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(Object.entries(editor.values).map(([key, value]) => [key, value.trim()]));
    const required = fields.find(field => field.required && !values[field.name]);
    if (required) return setFeedback({ error: `${required.label} is required.` });
    setBusy(true);
    setFeedback({});
    try {
      const saved = await api(editor.id ? path + "/" + editor.id : path, {
        method: editor.id ? "PUT" : "POST", token, body: values
      });
      setQuery(current => ({ ...current, records: editor.id
        ? current.records.map(record => record._id === saved._id ? saved : record)
        : [...current.records, saved] }));
      setFeedback({ status: editor.id ? `${label} updated.` : `${label} created.` });
      setEditor(null);
    } catch (error) {
      setFeedback({ error: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function remove(record) {
    if (!window.confirm(`Delete this ${label.toLowerCase()}?`)) return;
    setFeedback({});
    setBusy(true);
    try {
      await api(path + "/" + record._id, { method: "DELETE", token });
      setQuery(current => ({ ...current, records: current.records.filter(item => item._id !== record._id) }));
      if (editor?.id === record._id) setEditor(null);
      setFeedback({ status: `${label} deleted.` });
    } catch (error) {
      setFeedback({ error: error.message });
    } finally {
      setBusy(false);
    }
  }

  if (!canRead) {
    return <p>{token && !user ? "Checking your session…" : <><Link to="/signin">Sign in</Link> to view contact records.</>}</p>;
  }

  return (
    <div>
      {user && <p className="record-access">{admin ? "Admin access" : "User access · Read only"}</p>}
      {admin && !editor && <button onClick={() => edit()} disabled={busy || query.loading || !!query.error}>Add {label.toLowerCase()}</button>}
      {feedback.status && <p role="status">{feedback.status}</p>}
      {feedback.error && <p role="alert">{feedback.error}</p>}
      {admin && editor && (
        <form ref={editorRef} className="portfolio-form panel" onSubmit={save}>
          <h3>{editor.id ? "Edit" : "Add"} {label.toLowerCase()}</h3>
          {fields.map(field => {
            const props = {
              name: field.name,
              value: editor.values[field.name],
              maxLength: field.max,
              required: field.required,
              disabled: busy,
              onChange: event => {
                const { name, value } = event.target;
                setEditor(current => ({ ...current, values: { ...current.values, [name]: value } }));
              }
            };
            return <label key={field.name}>{field.label}
              {field.multiline ? <textarea rows={4} {...props} /> :
                <input type={field.type ?? "text"} pattern={field.pattern} {...props} />}
            </label>;
          })}
          <div className="actions">
            <button disabled={busy}>{busy ? "Saving…" : `Save ${label.toLowerCase()}`}</button>
            <button type="button" disabled={busy} onClick={() => { setEditor(null); setFeedback({}); }}>Cancel</button>
          </div>
        </form>
      )}
      {query.loading && <p role="status">Loading records…</p>}
      {query.error && <p role="alert">{query.error} <button onClick={() => {
        setQuery({ records: [], loading: true, error: "" });
        setRevision(value => value + 1);
      }}>Retry</button></p>}
      {!query.loading && !query.error && !query.records.length && <p>No records yet.</p>}
      {query.records.map(record => (
        <article className="panel record" key={record._id}>
          {renderRecord(record)}
          {admin && <div className="actions">
            <button disabled={busy} onClick={() => edit(record)}>Edit</button>
            <button disabled={busy} className="danger" onClick={() => remove(record)}>Delete</button>
          </div>}
        </article>
      ))}
    </div>
  );
}

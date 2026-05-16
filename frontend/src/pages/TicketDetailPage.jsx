import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiDelete, apiGet, apiPatch } from "../api/client.js";
import { domainClass, priorityClass, PRIORITIES, STATUSES, statusClass } from "../constants.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Layout from "../components/Layout.jsx";
import Spinner from "../components/Spinner.jsx";

export default function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const t = await apiGet(`/tickets/${id}`);
      setTicket(t);
      setStatus(t.status);
      setPriority(t.priority);
    } catch (e) {
      setError(e.message || "Ticket not found");
      setTicket(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveUpdates() {
    if (!ticket) return;
    const body = {};
    if (status !== ticket.status) body.status = status;
    if (priority !== ticket.priority) body.priority = priority;
    if (Object.keys(body).length === 0) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await apiPatch(`/tickets/${ticket.id}`, body);
      setTicket(updated);
      setStatus(updated.status);
      setPriority(updated.priority);
    } catch (e) {
      setError(e.message || "Update failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!ticket) return;
    if (!window.confirm(`Delete ticket #${ticket.id} “${ticket.title}”? This cannot be undone.`)) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await apiDelete(`/tickets/${ticket.id}`);
      navigate("/", { replace: true });
    } catch (e) {
      setError(e.message || "Delete failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Layout>
        <Spinner label="Loading ticket" />
      </Layout>
    );
  }

  if (!ticket) {
    return (
      <Layout>
        <div className="space-y-4">
          {error && <ErrorBanner message={error} onRetry={load} />}
          <p className="text-slate-400">
            <Link to="/" className="text-accent hover:underline">
              Back to dashboard
            </Link>
          </p>
        </div>
      </Layout>
    );
  }

  const created = new Date(ticket.created_at).toLocaleString(undefined, {
    dateStyle: "full",
    timeStyle: "short",
  });

  const dirty = status !== ticket.status || priority !== ticket.priority;

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Ticket #{ticket.id}</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">{ticket.title}</h1>
            <p className="mt-2 text-sm text-slate-500">Created {created}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/"
              className="rounded-lg border border-surface-border px-4 py-2 text-sm text-slate-300 hover:bg-surface-raised"
            >
              ← Dashboard
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving}
              className="rounded-lg border border-rose-500/50 bg-rose-500/10 px-4 py-2 text-sm text-rose-200 hover:bg-rose-500/20 disabled:opacity-50"
            >
              Delete
            </button>
          </div>
        </div>

        {error && <ErrorBanner message={error} onRetry={load} />}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4 rounded-2xl border border-surface-border bg-surface-raised/40 p-6">
            <h2 className="font-display text-sm font-semibold text-slate-300">Description</h2>
            <p className="whitespace-pre-wrap text-slate-200 leading-relaxed">{ticket.description}</p>
          </div>

          <div className="space-y-5 rounded-2xl border border-surface-border bg-surface-raised/40 p-6">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Domain</p>
              <span
                className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-medium ring-1 ${domainClass(ticket.domain)}`}
              >
                {ticket.domain}
              </span>
            </div>

            <label className="block text-sm text-slate-400">
              Priority
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <span className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${priorityClass(priority)}`}>
                {priority}
              </span>
            </label>

            <label className="block text-sm text-slate-400">
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <span className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClass(status)}`}>
                {status}
              </span>
            </label>

            <button
              type="button"
              onClick={saveUpdates}
              disabled={!dirty || saving}
              className="w-full rounded-lg bg-accent py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 hover:bg-accent-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
            <p className="text-xs text-slate-500">
              Flow: Open → In Progress → Closed. All statuses remain editable for admin flexibility.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}

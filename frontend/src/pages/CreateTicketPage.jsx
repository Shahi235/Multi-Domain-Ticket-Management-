import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiPost } from "../api/client.js";
import { DOMAINS, PRIORITIES } from "../constants.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Layout from "../components/Layout.jsx";

const initial = {
  title: "",
  description: "",
  domain: "Engineering",
  priority: "Medium",
  status: "Open",
};

export default function CreateTicketPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const created = await apiPost("/tickets", {
        title: form.title,
        description: form.description,
        domain: form.domain,
        priority: form.priority,
        status: form.status,
      });
      navigate(`/tickets/${created.id}`);
    } catch (err) {
      setError(err.message || "Could not create ticket");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-xl space-y-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Create ticket</h1>
          <p className="mt-1 text-slate-400">Structured data for your internal workflow.</p>
        </div>

        {error && <ErrorBanner message={error} />}

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-surface-border bg-surface-raised/40 p-6 shadow-xl"
        >
          <label className="block text-sm text-slate-400">
            Title <span className="text-rose-400">*</span>
            <input
              required
              maxLength={255}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              placeholder="Short summary"
            />
          </label>

          <label className="block text-sm text-slate-400">
            Description <span className="text-rose-400">*</span>
            <textarea
              required
              rows={5}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              placeholder="Context, steps, links…"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-slate-400">
              Domain
              <select
                value={form.domain}
                onChange={(e) => setForm((f) => ({ ...f, domain: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              >
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-slate-400">
              Priority
              <select
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block text-sm text-slate-400">
            Initial status
            <select
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            >
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Closed">Closed</option>
            </select>
          </label>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 hover:bg-accent-muted disabled:opacity-50"
            >
              {submitting ? "Saving…" : "Create ticket"}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-lg border border-surface-border px-5 py-2.5 text-sm text-slate-300 hover:bg-surface-border/40"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}

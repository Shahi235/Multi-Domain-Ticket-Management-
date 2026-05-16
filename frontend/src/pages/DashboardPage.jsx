import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../api/client.js";
import { DOMAINS, PRIORITIES, STATUSES } from "../constants.js";
import EmptyState from "../components/EmptyState.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Layout from "../components/Layout.jsx";
import Spinner from "../components/Spinner.jsx";
import SummaryCard from "../components/SummaryCard.jsx";
import TicketTableRow from "../components/TicketTableRow.jsx";

export default function DashboardPage() {
  const [tickets, setTickets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    domain: "",
    priority: "",
    status: "",
    search: "",
  });
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search.trim()), 400);
    return () => clearTimeout(t);
  }, [filters.search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (filters.domain) params.domain = filters.domain;
      if (filters.priority) params.priority = filters.priority;
      if (filters.status) params.status = filters.status;
      if (debouncedSearch) params.search = debouncedSearch;
      const [list, sum] = await Promise.all([
        apiGet("/tickets", params),
        apiGet("/tickets/summary"),
      ]);
      setTickets(list);
      setSummary(sum);
    } catch (e) {
      setError(e.message || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }, [filters.domain, filters.priority, filters.status, debouncedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  const filterBar = useMemo(
    () => (
      <div className="flex flex-col gap-4 rounded-2xl border border-surface-border bg-surface-raised/40 p-4 sm:flex-row sm:flex-wrap sm:items-end">
        <label className="flex flex-1 min-w-[140px] flex-col gap-1 text-xs text-slate-400">
          Search title
          <input
            type="search"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            placeholder="Type to filter…"
            className="rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </label>
        <label className="flex min-w-[130px] flex-col gap-1 text-xs text-slate-400">
          Domain
          <select
            value={filters.domain}
            onChange={(e) => setFilters((f) => ({ ...f, domain: e.target.value }))}
            className="rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          >
            <option value="">All</option>
            {DOMAINS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-[120px] flex-col gap-1 text-xs text-slate-400">
          Priority
          <select
            value={filters.priority}
            onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))}
            className="rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          >
            <option value="">All</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-[130px] flex-col gap-1 text-xs text-slate-400">
          Status
          <select
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            className="rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          >
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => setFilters({ domain: "", priority: "", status: "", search: "" })}
          className="rounded-lg border border-surface-border px-4 py-2 text-sm text-slate-300 hover:bg-surface-border/50"
        >
          Clear filters
        </button>
      </div>
    ),
    [filters],
  );

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">Dashboard</h1>
          <p className="mt-1 text-slate-400">View and filter tickets across domains.</p>
        </div>

        {summary && (
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard label="Total tickets" value={summary.total_tickets} />
            <SummaryCard
              label="High + Critical"
              value={summary.high_priority_count}
              sub="Priority risk indicator"
            />
            <SummaryCard
              label="Domains tracked"
              value={Object.keys(summary.tickets_per_domain).length}
              sub="Engineering · DevOps · HR · IT · Finance"
            />
            <SummaryCard
              label="Statuses"
              value={Object.keys(summary.tickets_per_status).length}
              sub="Open · In Progress · Closed"
            />
          </section>
        )}

        {summary && (
          <section className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-surface-border bg-surface-raised/40 p-5">
              <h2 className="font-display text-sm font-semibold text-slate-200">Tickets per domain</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {Object.entries(summary.tickets_per_domain).map(([k, v]) => (
                  <li key={k} className="flex justify-between text-slate-400">
                    <span>{k}</span>
                    <span className="font-medium text-white">{v}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-surface-border bg-surface-raised/40 p-5">
              <h2 className="font-display text-sm font-semibold text-slate-200">Tickets per status</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {Object.entries(summary.tickets_per_status).map(([k, v]) => (
                  <li key={k} className="flex justify-between text-slate-400">
                    <span>{k}</span>
                    <span className="font-medium text-white">{v}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {filterBar}

        {error && <ErrorBanner message={error} onRetry={load} />}

        {loading ? (
          <Spinner label="Loading tickets" />
        ) : tickets.length === 0 ? (
          <EmptyState
            title="No tickets match your filters"
            hint="Create a ticket or adjust filters to see results."
            action={
              <Link
                to="/tickets/new"
                className="inline-flex rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-accent/30 hover:bg-accent-muted"
              >
                Create ticket
              </Link>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-surface-border bg-surface-raised/30">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-surface-raised/80 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Ticket</th>
                    <th className="px-4 py-3 font-medium">Domain</th>
                    <th className="px-4 py-3 font-medium">Priority</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="hidden md:table-cell px-4 py-3 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((t) => (
                    <TicketTableRow key={t.id} ticket={t} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

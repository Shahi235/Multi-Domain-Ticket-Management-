import { NavLink } from "react-router-dom";

const linkBase =
  "rounded-lg px-3 py-2 text-sm font-medium transition-colors";
const inactive = "text-slate-400 hover:bg-surface-raised hover:text-white";
const active = "bg-accent/15 text-accent ring-1 ring-accent/40";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-surface-border bg-surface-raised/80 backdrop-blur-md sticky top-0 z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-indigo-600 font-display text-sm font-bold text-white shadow-lg shadow-accent/25">
              TM
            </div>
            <div>
              <p className="font-display text-lg font-semibold tracking-tight text-white">
                Ticket Desk
              </p>
              <p className="text-xs text-slate-500">Internal · Multi-domain</p>
            </div>
          </div>
          <nav className="flex flex-wrap items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `${linkBase} ${isActive ? active : inactive}`}
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/tickets/new"
              className={({ isActive }) => `${linkBase} ${isActive ? active : inactive}`}
            >
              New ticket
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      <footer className="border-t border-surface-border py-6 text-center text-xs text-slate-500">
        Single admin · No authentication (assignment scope)
      </footer>
    </div>
  );
}

export const DOMAINS = ["Engineering", "DevOps", "HR", "IT", "Finance"];
export const PRIORITIES = ["Low", "Medium", "High", "Critical"];
export const STATUSES = ["Open", "In Progress", "Closed"];

export function priorityClass(p) {
  switch (p) {
    case "Critical":
      return "bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40";
    case "High":
      return "bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/40";
    case "Medium":
      return "bg-sky-500/20 text-sky-200 ring-1 ring-sky-500/40";
    default:
      return "bg-slate-500/20 text-slate-300 ring-1 ring-slate-500/40";
  }
}

export function statusClass(s) {
  switch (s) {
    case "Open":
      return "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/35";
    case "In Progress":
      return "bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-500/40";
    case "Closed":
      return "bg-slate-600/40 text-slate-300 ring-1 ring-slate-500/30";
    default:
      return "bg-slate-500/20 text-slate-300";
  }
}

export function domainClass(d) {
  const map = {
    Engineering: "text-violet-300 bg-violet-500/15 ring-violet-500/30",
    DevOps: "text-cyan-300 bg-cyan-500/15 ring-cyan-500/30",
    HR: "text-pink-300 bg-pink-500/15 ring-pink-500/30",
    IT: "text-blue-300 bg-blue-500/15 ring-blue-500/30",
    Finance: "text-lime-300 bg-lime-500/15 ring-lime-500/30",
  };
  return map[d] || "text-slate-300 bg-slate-500/15 ring-slate-500/30";
}

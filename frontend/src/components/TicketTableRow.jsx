import { Link } from "react-router-dom";
import { domainClass, priorityClass, statusClass } from "../constants.js";

export default function TicketTableRow({ ticket }) {
  const created = new Date(ticket.created_at).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <tr className="border-b border-surface-border/80 hover:bg-surface-raised/50 transition-colors">
      <td className="px-4 py-3">
        <Link
          to={`/tickets/${ticket.id}`}
          className="font-medium text-white hover:text-accent transition-colors"
        >
          {ticket.title}
        </Link>
        <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">{ticket.description}</p>
      </td>
      <td className="px-4 py-3">
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${domainClass(ticket.domain)}`}
        >
          {ticket.domain}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${priorityClass(ticket.priority)}`}>
          {ticket.priority}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClass(ticket.status)}`}>
          {ticket.status}
        </span>
      </td>
      <td className="hidden md:table-cell px-4 py-3 text-sm text-slate-500 whitespace-nowrap">{created}</td>
    </tr>
  );
}

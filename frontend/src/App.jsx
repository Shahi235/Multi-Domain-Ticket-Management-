import { Route, Routes } from "react-router-dom";
import CreateTicketPage from "./pages/CreateTicketPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import TicketDetailPage from "./pages/TicketDetailPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/tickets/new" element={<CreateTicketPage />} />
      <Route path="/tickets/:id" element={<TicketDetailPage />} />
    </Routes>
  );
}

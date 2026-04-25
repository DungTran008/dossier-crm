import { createBrowserRouter, Navigate } from "react-router-dom";
import Layout from "./layouts/Layout";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import AddLead from "./pages/AddLead";
import LeadDetails from "./pages/LeadDetails";
import CalendarPage from "./pages/Calendar";
import Reports from "./pages/Reports";
import Login from "./pages/Login";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      {
        path: "leads",
        element: <Leads />,
      },
      {
        path: "leads/add",
        element: <AddLead />,
      },
      {
        path: "leads/:id",
        element: <LeadDetails />,
      },
      {
        path: "calendar",
        element: <CalendarPage />,
      },
      {
        path: "reports",
        element: <Reports />,
      },
    ],
  },
]);

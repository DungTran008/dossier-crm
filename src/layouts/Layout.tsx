import { Outlet, Navigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { useAuthContext } from "../contexts/AuthContext";
import LoadingSpinner from "../components/ui/LoadingSpinner";

export default function Layout() {
  const { session, loading } = useAuthContext();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-surface w-full">
        <LoadingSpinner size="lg" message="Đang tải hệ thống..." />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-surface text-on-surface font-body antialiased">
      <Sidebar />
      <div className="flex-1 flex flex-col md:ml-64 h-screen overflow-hidden bg-background relative z-0">
        <Topbar />
        <main className="flex-1 overflow-y-auto w-full relative z-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

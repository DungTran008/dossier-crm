import { Link, useLocation } from "react-router-dom";
import { cn } from "../lib/utils";
import {
  LayoutDashboard,
  UserSearch,
  Calendar,
  LineChart,
  HelpCircle,
  Settings,
  LogOut,
} from "lucide-react";

export default function Sidebar() {
  const location = useLocation();

  const navLinks = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Leads", href: "/leads", icon: UserSearch },
    { label: "Calendar", href: "/calendar", icon: Calendar },
    { label: "Reports", href: "/reports", icon: LineChart },
    { label: "Help", href: "/help", icon: HelpCircle },
  ];

  return (
    <nav className="bg-[#f5f4ed] dark:bg-stone-900 text-orange-800 dark:text-orange-500 font-sans text-sm tracking-wide uppercase font-semibold text-stone-700 dark:text-stone-300 h-screen w-64 fixed left-0 top-0 flex-col py-8 gap-4 z-20 transition-all ease-in-out duration-200 hidden md:flex">
      {/* Header */}
      <div className="px-8 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary font-headline text-xl">
            A
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 font-headline capitalize">The Atelier</h1>
            <p className="text-xs text-on-surface-variant font-label normal-case tracking-normal">Executive Dossier</p>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="flex-1 flex flex-col gap-2 px-4">
        {navLinks.map((link) => {
          const isActive = location.pathname.startsWith(link.href) && link.href !== "#";
          return (
            <Link
              key={link.label}
              to={link.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                isActive 
                  ? "text-orange-900 dark:text-orange-400 border-r-4 border-orange-800 dark:border-orange-500 bg-[#fbf9f2] dark:bg-stone-950" 
                  : "text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-200/50 dark:hover:bg-stone-800/50"
              )}
            >
              <link.icon className="w-5 h-5" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Footer Nav */}
      <div className="px-4 mt-auto flex flex-col gap-2">
        <Link
          to="/settings"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-200/50 dark:hover:bg-stone-800/50 transition-all"
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </Link>
        <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-stone-500 hover:text-primary hover:bg-surface-variant/50 transition-all text-left w-full mt-4">
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
}

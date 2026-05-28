import { NavLink } from "react-router-dom";
import { BookOpen, FileText, ShieldCheck, AlertTriangle, Network, Cpu } from "lucide-react";
import clsx from "clsx";

const NAV = [
  { to: "/", icon: BookOpen,      label: "Story Breakdown",       sub: "Tasks · Estimates · Risks" },
  { to: "/docs",  icon: FileText,     label: "API Doc Generator",     sub: "OpenAPI → Docs" },
  { to: "/review",icon: ShieldCheck,  label: "Code Review",           sub: "Security · Quality" },
  { to: "/incidents", icon: AlertTriangle, label: "Incident Analysis",  sub: "Logs → Root Cause" },
  { to: "/architecture", icon: Network, label: "Architecture Design",  sub: "System design" },
];

export default function Sidebar() {
  return (
    <aside className="w-64 shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col min-h-screen">
      <div className="px-5 py-5 border-b border-gray-800">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-6 h-6 text-blue-400" />
          <div>
            <p className="font-bold text-white text-sm leading-none">DevAI Platform</p>
            <p className="text-xs text-gray-500 mt-0.5">Engineering Assistant</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ to, icon: Icon, label, sub }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              clsx(
                "flex items-start gap-3 px-3 py-2.5 rounded-lg transition-colors group",
                isActive
                  ? "bg-blue-600/20 border border-blue-600/30 text-white"
                  : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={clsx("w-4 h-4 mt-0.5 shrink-0", isActive ? "text-blue-400" : "text-gray-500 group-hover:text-gray-300")} />
                <div>
                  <p className="text-sm font-medium leading-none">{label}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{sub}</p>
                </div>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-gray-800">
        <p className="text-xs text-gray-600">Powered by Claude AI</p>
      </div>
    </aside>
  );
}

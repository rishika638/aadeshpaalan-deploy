import { NavLink } from "react-router-dom";
import { setSession } from "../api/client";
import { useSession } from "../api/sessionStore";

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          "block px-3 py-2 rounded-md text-sm font-medium transition-colors",
          isActive ? "bg-slate-800 text-white" : "text-slate-300 hover:bg-slate-900 hover:text-white"
        ].join(" ")
      }
    >
      {label}
    </NavLink>
  );
}

export function Sidebar() {
  const session = useSession();

  return (
    <aside className="w-72 border-r border-white/10 bg-black/40 backdrop-blur-md h-screen sticky top-0 flex flex-col overflow-y-auto">

      {/* ── Emblem + Branding ─────────────────────────────────────────── */}
      <div className="flex flex-col items-center px-4 pt-6 pb-5 border-b border-slate-800/60">
        <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-saffron/40 shadow-lg shadow-saffron/10 mb-3">
          <img
            src="/emblem.jpeg"
            alt="Karnataka High Court Emblem"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="text-center">
          <div className="text-sm font-bold tracking-wide text-slate-100">AadeshPaalan</div>
          <div className="text-[10px] text-slate-400 mt-0.5 leading-tight">
            High Court of Karnataka
          </div>
          <div className="text-[10px] text-slate-500 leading-tight">
            Compliance Execution Overlay
          </div>
        </div>
      </div>

      {/* ── Navigation ───────────────────────────────────────────────── */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <NavItem to="/" label="Dashboard" />
        <NavItem to="/upload" label="Upload Judgment" />
      </nav>

      {/* ── User info ────────────────────────────────────────────────── */}
      <div className="px-4 pb-5 pt-4 border-t border-slate-800">
        {session ? (
          <div className="space-y-1">
            <div className="text-[10px] text-slate-500 uppercase tracking-widest">Signed in as</div>
            <div className="text-sm font-semibold text-slate-100">{session.name}</div>
            <div className="text-xs text-slate-400 capitalize">{session.role}</div>
            <button
              className="w-full mt-3 px-3 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
              onClick={() => setSession(null)}
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="text-xs text-slate-500">Not signed in</div>
        )}
      </div>
    </aside>
  );
}

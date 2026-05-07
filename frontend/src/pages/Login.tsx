import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { apiFetch, setSession } from "../api/client";

export function Login() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const [email, setEmail] = useState("reviewer@karnataka.gov.in");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Emblem + title */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-saffron/50 shadow-xl shadow-saffron/10 mb-4">
          <img
            src="/emblem.jpeg"
            alt="Karnataka High Court Emblem"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="text-center">
          <div className="text-lg font-bold tracking-wide text-slate-100">High Court of Karnataka</div>
          <div className="text-xs text-slate-400 mt-1">AadeshPaalan — Court Order Compliance System</div>
        </div>
      </div>

      {/* Login card */}
      <div className="border border-slate-800 rounded-xl bg-slate-950/40 p-6 shadow-2xl">
        <div className="text-base font-semibold text-slate-100">Officer Sign In</div>
        <div className="text-xs text-slate-500 mt-1">
          Internal access only · Session timeout: 8 hours
        </div>

        <div className="mt-5 space-y-3">
          <label className="block">
            <div className="text-xs text-slate-400 mb-1.5">Official Email Address</div>
            <input
              className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-saffron/50 transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !loading && document.getElementById("login-btn")?.click()}
              placeholder="name@karnataka.gov.in"
            />
          </label>
        </div>

        <button
          id="login-btn"
          disabled={loading}
          className="mt-5 w-full px-4 py-2.5 rounded-md bg-saffron text-slate-950 font-semibold text-sm hover:brightness-95 disabled:opacity-40 transition-all"
          onClick={async () => {
            setError(null);
            setLoading(true);
            try {
              const res = await apiFetch<{ access_token: string; name: string; role: string }>("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ email })
              });
              setSession({ token: res.access_token, name: res.name, role: res.role as any });
              await qc.invalidateQueries();
              nav("/", { replace: true });
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setLoading(false);
            }
          }}
        >
          {loading ? "Signing in…" : "Continue"}
        </button>

        {error && <div className="mt-4 text-xs text-risk-overdue bg-risk-overdue/10 border border-risk-overdue/20 rounded-md px-3 py-2">{error}</div>}

        <div className="mt-5 pt-4 border-t border-slate-800 text-[10px] text-slate-600 text-center leading-relaxed">
          Authorised personnel only · All access is logged and auditable
        </div>
      </div>
    </div>
  );
}

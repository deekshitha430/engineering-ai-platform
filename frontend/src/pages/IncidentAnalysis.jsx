import { useState } from "react";
import { AlertTriangle, Sparkles } from "lucide-react";
import { streamPost } from "../lib/stream";
import OutputPanel from "../components/OutputPanel";

const EXAMPLE_LOGS = `2024-01-15 03:42:11 ERROR [payment-service] Connection pool exhausted: timeout after 30000ms
2024-01-15 03:42:11 ERROR [payment-service] Failed to acquire DB connection: HikariPool-1 - Connection is not available
2024-01-15 03:42:12 ERROR [payment-service] Transaction rollback: java.sql.SQLTimeoutException
2024-01-15 03:42:12 WARN  [payment-service] Retry attempt 1/3 for txn TXN-9182736
2024-01-15 03:42:13 ERROR [payment-service] Retry attempt 2/3 failed - DB unreachable
2024-01-15 03:42:15 ERROR [payment-service] All retries exhausted for TXN-9182736. Payment failed.
2024-01-15 03:42:15 ERROR [api-gateway] 503 Service Unavailable - downstream payment-service
2024-01-15 03:42:16 ALERT [monitoring] Error rate spike: 847 errors/min (threshold: 50)
2024-01-15 03:42:16 ALERT [monitoring] P99 latency: 28400ms (SLA: 500ms)`;

export default function IncidentAnalysis() {
  const [logs, setLogs] = useState("");
  const [service, setService] = useState("");
  const [environment, setEnvironment] = useState("production");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    if (!logs.trim()) return;
    setOutput("");
    setError("");
    setLoading(true);
    await streamPost(
      "/api/incidents/analyze",
      { logs, service, environment },
      (chunk) => setOutput((p) => p + chunk),
      () => setLoading(false),
      (e) => { setError(e); setLoading(false); }
    );
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-5 border-b border-gray-800">
        <div className="flex items-center gap-2 mb-1">
          <AlertTriangle className="w-5 h-5 text-orange-400" />
          <h1 className="text-lg font-semibold text-white">Incident Analysis</h1>
        </div>
        <p className="text-sm text-gray-500">
          Paste logs or error traces — get root cause, immediate fixes, and a runbook.
        </p>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-80 shrink-0 border-r border-gray-800 flex flex-col p-5 gap-4 overflow-y-auto">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Logs / Error Trace</label>
              <button onClick={() => { setLogs(EXAMPLE_LOGS); setService("payment-service"); }}
                className="text-xs text-blue-400 hover:text-blue-300">
                Load example
              </button>
            </div>
            <textarea
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-xs text-gray-200 font-mono resize-none focus:outline-none focus:border-orange-500 h-56"
              placeholder="Paste logs, stack traces, or error messages..."
              value={logs}
              onChange={(e) => setLogs(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Service Name</label>
            <input
              className="mt-1.5 w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-orange-500"
              placeholder="e.g. payment-service"
              value={service}
              onChange={(e) => setService(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Environment</label>
            <select
              className="mt-1.5 w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-orange-500"
              value={environment}
              onChange={(e) => setEnvironment(e.target.value)}
            >
              <option value="production">Production</option>
              <option value="staging">Staging</option>
              <option value="development">Development</option>
            </select>
          </div>

          <button
            onClick={run}
            disabled={loading || !logs.trim()}
            className="flex items-center justify-center gap-2 bg-orange-700 hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Analyzing…" : "Analyze Incident"}
          </button>

          {error && <p className="text-red-400 text-xs">{error}</p>}
        </div>

        <OutputPanel output={output} loading={loading} placeholder="Incident analysis will appear here." />
      </div>
    </div>
  );
}

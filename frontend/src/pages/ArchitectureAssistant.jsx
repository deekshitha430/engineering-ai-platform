import { useState } from "react";
import { Network, Sparkles } from "lucide-react";
import { streamPost } from "../lib/stream";
import OutputPanel from "../components/OutputPanel";

const EXAMPLES = [
  "Design a scalable payment processing service",
  "Design a real-time fraud detection system",
  "Design a multi-tenant API gateway for financial services",
  "Design an event-driven order management system",
  "Design a distributed rate limiting service",
];

const SCALES = [
  { value: "startup", label: "Startup (< 10K req/day)" },
  { value: "medium", label: "Mid-scale (1M req/day)" },
  { value: "large", label: "Large (100M req/day)" },
  { value: "hyperscale", label: "Hyperscale (Visa/Mastercard)" },
];

export default function ArchitectureAssistant() {
  const [requirement, setRequirement] = useState("");
  const [scale, setScale] = useState("medium");
  const [constraints, setConstraints] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    if (!requirement.trim()) return;
    setOutput("");
    setError("");
    setLoading(true);
    await streamPost(
      "/api/architecture/design",
      { requirement, scale, constraints },
      (chunk) => setOutput((p) => p + chunk),
      () => setLoading(false),
      (e) => { setError(e); setLoading(false); }
    );
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-5 border-b border-gray-800">
        <div className="flex items-center gap-2 mb-1">
          <Network className="w-5 h-5 text-cyan-400" />
          <h1 className="text-lg font-semibold text-white">Architecture Assistant</h1>
        </div>
        <p className="text-sm text-gray-500">
          Describe a system — get architecture diagrams, DB strategy, caching, Kafka design, scaling plan.
        </p>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-80 shrink-0 border-r border-gray-800 flex flex-col p-5 gap-4 overflow-y-auto">
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">System Requirement</label>
            <textarea
              className="mt-1.5 w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-200 resize-none focus:outline-none focus:border-cyan-500 h-24"
              placeholder="e.g. Design a scalable payment processing service"
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Scale</label>
            <select
              className="mt-1.5 w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-cyan-500"
              value={scale}
              onChange={(e) => setScale(e.target.value)}
            >
              {SCALES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Constraints (optional)</label>
            <textarea
              className="mt-1.5 w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-200 resize-none focus:outline-none focus:border-cyan-500 h-16"
              placeholder="e.g. Must be PCI-DSS compliant, on-prem only, team of 5..."
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
            />
          </div>

          <button
            onClick={run}
            disabled={loading || !requirement.trim()}
            className="flex items-center justify-center gap-2 bg-cyan-700 hover:bg-cyan-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Designing…" : "Design Architecture"}
          </button>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <div>
            <p className="text-xs text-gray-600 uppercase tracking-wider mb-2">Examples</p>
            <div className="space-y-1.5">
              {EXAMPLES.map((ex) => (
                <button key={ex} onClick={() => setRequirement(ex)}
                  className="w-full text-left text-xs text-gray-500 hover:text-gray-300 hover:bg-gray-800 rounded px-2 py-1.5 transition-colors">
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </div>

        <OutputPanel output={output} loading={loading} placeholder="Architecture design will appear here." />
      </div>
    </div>
  );
}

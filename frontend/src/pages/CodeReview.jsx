import { useState } from "react";
import { ShieldCheck, Sparkles } from "lucide-react";
import { streamPost } from "../lib/stream";
import OutputPanel from "../components/OutputPanel";

const EXAMPLE_CODE = `@app.post("/transfer")
async def transfer_funds(
    from_account: str,
    to_account: str,
    amount: float,
    db: Session = Depends(get_db)
):
    sender = db.query(Account).filter(Account.id == from_account).first()
    receiver = db.query(Account).filter(Account.id == to_account).first()

    if sender.balance >= amount:
        sender.balance -= amount
        receiver.balance += amount
        db.commit()
        return {"status": "success"}

    return {"status": "failed"}`;

const LANGUAGES = ["python", "javascript", "typescript", "java", "go", "rust", "sql"];

export default function CodeReview() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [context, setContext] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    if (!code.trim()) return;
    setOutput("");
    setError("");
    setLoading(true);
    await streamPost(
      "/api/review/code",
      { code, language, context },
      (chunk) => setOutput((p) => p + chunk),
      () => setLoading(false),
      (e) => { setError(e); setLoading(false); }
    );
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-5 border-b border-gray-800">
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="w-5 h-5 text-purple-400" />
          <h1 className="text-lg font-semibold text-white">AI Code Review</h1>
        </div>
        <p className="text-sm text-gray-500">
          Security vulnerabilities, code smells, missing validations, architecture problems — reviewed like a senior engineer.
        </p>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-80 shrink-0 border-r border-gray-800 flex flex-col p-5 gap-4 overflow-y-auto">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Code</label>
              <button onClick={() => { setCode(EXAMPLE_CODE); setLanguage("python"); setContext("Payment transfer endpoint in a fintech API"); }}
                className="text-xs text-blue-400 hover:text-blue-300">
                Load example
              </button>
            </div>
            <textarea
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-xs text-gray-200 font-mono resize-none focus:outline-none focus:border-purple-500 h-52"
              placeholder="Paste your code here..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Language</label>
              <select
                className="mt-1.5 w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-purple-500"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Context (optional)</label>
            <textarea
              className="mt-1.5 w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-200 resize-none focus:outline-none focus:border-purple-500 h-16"
              placeholder="e.g. Payment service, handles real money..."
              value={context}
              onChange={(e) => setContext(e.target.value)}
            />
          </div>

          <button
            onClick={run}
            disabled={loading || !code.trim()}
            className="flex items-center justify-center gap-2 bg-purple-700 hover:bg-purple-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Reviewing…" : "Review Code"}
          </button>

          {error && <p className="text-red-400 text-xs">{error}</p>}
        </div>

        <OutputPanel output={output} loading={loading} placeholder="Review results will appear here." />
      </div>
    </div>
  );
}

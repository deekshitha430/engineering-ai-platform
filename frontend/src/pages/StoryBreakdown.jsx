import { useState } from "react";
import { BookOpen, Sparkles } from "lucide-react";
import { streamPost } from "../lib/stream";
import OutputPanel from "../components/OutputPanel";

const EXAMPLES = [
  "Build user authentication with MFA",
  "Add real-time payment notifications via WebSocket",
  "Implement fraud score threshold alerts for merchants",
  "Design an API rate-limiting system for partner integrations",
];

export default function StoryBreakdown() {
  const [story, setStory] = useState("");
  const [context, setContext] = useState("");
  const [teamSize, setTeamSize] = useState(2);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    if (!story.trim()) return;
    setOutput("");
    setError("");
    setLoading(true);
    await streamPost(
      "/api/stories/breakdown",
      { story, context, team_size: teamSize },
      (chunk) => setOutput((p) => p + chunk),
      () => setLoading(false),
      (e) => { setError(e); setLoading(false); }
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-800">
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="w-5 h-5 text-blue-400" />
          <h1 className="text-lg font-semibold text-white">AI Story Breakdown</h1>
        </div>
        <p className="text-sm text-gray-500">
          Turn a feature request into backend tasks, frontend tasks, DB changes, API contracts, estimates and risks.
        </p>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Input pane */}
        <div className="w-80 shrink-0 border-r border-gray-800 flex flex-col p-5 gap-4 overflow-y-auto">
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Feature Request</label>
            <textarea
              className="mt-1.5 w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-200 resize-none focus:outline-none focus:border-blue-500 h-28"
              placeholder="e.g. Build user authentication with MFA"
              value={story}
              onChange={(e) => setStory(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Context (optional)</label>
            <textarea
              className="mt-1.5 w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-200 resize-none focus:outline-none focus:border-blue-500 h-20"
              placeholder="Tech stack, existing constraints, dependencies..."
              value={context}
              onChange={(e) => setContext(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Team Size</label>
            <select
              className="mt-1.5 w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
              value={teamSize}
              onChange={(e) => setTeamSize(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n} engineer{n > 1 ? "s" : ""}</option>
              ))}
            </select>
          </div>

          <button
            onClick={run}
            disabled={loading || !story.trim()}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Generating…" : "Generate Breakdown"}
          </button>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <div>
            <p className="text-xs text-gray-600 uppercase tracking-wider mb-2">Examples</p>
            <div className="space-y-1.5">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => setStory(ex)}
                  className="w-full text-left text-xs text-gray-500 hover:text-gray-300 hover:bg-gray-800 rounded px-2 py-1.5 transition-colors"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </div>

        <OutputPanel output={output} loading={loading} placeholder="Your engineering breakdown will appear here." />
      </div>
    </div>
  );
}

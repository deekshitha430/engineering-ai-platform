import { useState } from "react";
import { FileText, Sparkles } from "lucide-react";
import { streamPost } from "../lib/stream";
import OutputPanel from "../components/OutputPanel";

const EXAMPLE_SPEC = `openapi: 3.0.0
info:
  title: Payment API
  version: 1.0.0
paths:
  /payments:
    post:
      summary: Create a payment
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                amount:
                  type: number
                currency:
                  type: string
                recipient_id:
                  type: string
                idempotency_key:
                  type: string
              required: [amount, currency, recipient_id]
      responses:
        '200':
          description: Payment created
          content:
            application/json:
              schema:
                type: object
                properties:
                  payment_id:
                    type: string
                  status:
                    type: string
                    enum: [pending, completed, failed]
                  created_at:
                    type: string`;

export default function ApiDocGenerator() {
  const [spec, setSpec] = useState("");
  const [format, setFormat] = useState("openapi");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    if (!spec.trim()) return;
    setOutput("");
    setError("");
    setLoading(true);
    await streamPost(
      "/api/docs/generate",
      { spec, format },
      (chunk) => setOutput((p) => p + chunk),
      () => setLoading(false),
      (e) => { setError(e); setLoading(false); }
    );
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-5 border-b border-gray-800">
        <div className="flex items-center gap-2 mb-1">
          <FileText className="w-5 h-5 text-green-400" />
          <h1 className="text-lg font-semibold text-white">API Documentation Generator</h1>
        </div>
        <p className="text-sm text-gray-500">
          Upload an OpenAPI spec or paste endpoint definitions — get full docs with examples and edge cases.
        </p>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-80 shrink-0 border-r border-gray-800 flex flex-col p-5 gap-4 overflow-y-auto">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">API Spec</label>
              <button
                onClick={() => setSpec(EXAMPLE_SPEC)}
                className="text-xs text-blue-400 hover:text-blue-300"
              >
                Load example
              </button>
            </div>
            <textarea
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-xs text-gray-200 font-mono resize-none focus:outline-none focus:border-green-500 h-64"
              placeholder="Paste OpenAPI YAML/JSON or endpoint code..."
              value={spec}
              onChange={(e) => setSpec(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Format</label>
            <select
              className="mt-1.5 w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-green-500"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            >
              <option value="openapi">OpenAPI / Swagger</option>
              <option value="fastapi">FastAPI route</option>
              <option value="express">Express.js route</option>
              <option value="grpc">gRPC proto</option>
              <option value="graphql">GraphQL schema</option>
            </select>
          </div>

          <button
            onClick={run}
            disabled={loading || !spec.trim()}
            className="flex items-center justify-center gap-2 bg-green-700 hover:bg-green-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Generating…" : "Generate Docs"}
          </button>

          {error && <p className="text-red-400 text-xs">{error}</p>}
        </div>

        <OutputPanel output={output} loading={loading} placeholder="Generated documentation will appear here." />
      </div>
    </div>
  );
}

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

export default function OutputPanel({ output, loading, placeholder }) {
  if (!output && !loading) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-600">
        <p className="text-sm">{placeholder ?? "Output will appear here."}</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-5">
      <div className="prose max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
          {output}
        </ReactMarkdown>
        {loading && <span className="cursor text-blue-400 text-lg">▌</span>}
      </div>
    </div>
  );
}

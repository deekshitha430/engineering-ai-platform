import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import StoryBreakdown from "./pages/StoryBreakdown";
import ApiDocGenerator from "./pages/ApiDocGenerator";
import CodeReview from "./pages/CodeReview";
import IncidentAnalysis from "./pages/IncidentAnalysis";
import ArchitectureAssistant from "./pages/ArchitectureAssistant";

export default function App() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden bg-gray-950">
        <Routes>
          <Route path="/"              element={<StoryBreakdown />} />
          <Route path="/docs"          element={<ApiDocGenerator />} />
          <Route path="/review"        element={<CodeReview />} />
          <Route path="/incidents"     element={<IncidentAnalysis />} />
          <Route path="/architecture"  element={<ArchitectureAssistant />} />
        </Routes>
      </main>
    </div>
  );
}

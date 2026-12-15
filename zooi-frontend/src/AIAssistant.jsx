
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { analyzeBug as analyzeBugRequest } from "./services/bugService";

function AIAssistant({ bugs }) {
  const [selectedBug, setSelectedBug] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bug = bugs.find(
    (item) => String(item.id) === String(selectedBug)
  );

  const analyzeBug = async () => {
    if (!bug) return;

    setLoading(true);
    setAnalysis("");
    setError("");

    try {
      const result = await analyzeBugRequest(
        bug.title,
        bug.description
      );

      setAnalysis(result.analysis);
    } catch (err) {
      console.error("AI Analysis Error:", err);
      setError("Unable to analyze this bug. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-assistant-page">
      <div className="assistant-hero">
        <div className="assistant-icon">✧</div>
        <p className="eyebrow">ZOOI INTELLIGENCE</p>
        <h2>Your AI Bug Assistant</h2>
        <p>
          Select a reported issue to explore its possible causes
          and get suggestions for resolving it.
        </p>
      </div>

      <div className="assistant-workspace">
        <div className="assistant-panel">
          <h3>Analyze a bug</h3>
          <p>Choose an issue from your workspace.</p>

          <label>Select Bug Report</label>

          <select
            value={selectedBug}
            onChange={(e) => {
              setSelectedBug(e.target.value);
              setAnalysis("");
              setError("");
            }}
          >
            <option value="">Choose a bug...</option>

            {bugs.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id} — {item.title}
              </option>
            ))}
          </select>

          {bug && (
            <div className="selected-bug">
              <span>{bug.id}</span>
              <h4>{bug.title}</h4>
              <p>Project: {bug.project}</p>
              <p>Severity: {bug.severity}</p>
              <p>Status: {bug.status}</p>
            </div>
          )}

          <button
            className="analyze-button"
            onClick={analyzeBug}
            disabled={!bug || loading}
          >
            {loading ? "Analyzing..." : "✧ Analyze Issue"}
          </button>
        </div>

        <div className="assistant-panel analysis-result">
          {loading ? (
            <div className="analysis-empty">
              <span>✧</span>
              <h3>Analyzing your bug...</h3>
              <p>Please wait while Zooi Intelligence examines the issue.</p>
            </div>
          ) : error ? (
            <div className="analysis-empty">
              <span>⚠</span>
              <h3>Analysis Failed</h3>
              <p>{error}</p>
            </div>
          ) : analysis ? (
            <div className="analysis-content">
              <div className="analysis-heading">
                <span>✧</span>
                <h3>AI Analysis</h3>
              </div>

              <div className="markdown-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {analysis
                    .replace(/\\\*\*/g, "**")
                    .replace(/\\\*/g, "*")}
                </ReactMarkdown>
              </div>
            </div>
          ) : (
            <div className="analysis-empty">
              <span>✧</span>
              <h3>Analysis will appear here</h3>
              <p>Select a bug report and click Analyze Issue.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AIAssistant;

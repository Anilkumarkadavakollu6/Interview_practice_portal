import { useState, useRef, useCallback } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8000/api";

const DIFF_STYLE = {
  Easy:   { color: "#4ade80", bg: "rgba(74,222,128,0.1)",  border: "rgba(74,222,128,0.25)" },
  Medium: { color: "#fbbf24", bg: "rgba(251,191,36,0.1)",  border: "rgba(251,191,36,0.25)" },
  Hard:   { color: "#f87171", bg: "rgba(248,113,113,0.1)", border: "rgba(248,113,113,0.25)" },
};

const MONACO_OPTIONS = {
  fontSize: 14,
  fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
  fontLigatures: true,
  lineNumbers: "on",
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  wordWrap: "on",
  padding: { top: 20, bottom: 20 },
  renderLineHighlight: "line",
  cursorBlinking: "smooth",
  cursorSmoothCaretAnimation: "on",
  bracketPairColorization: { enabled: true },
  tabSize: 4,
  automaticLayout: true,
  smoothScrolling: true,
};

function defineTheme(monaco) {
  monaco.editor.defineTheme("coding-dark", {
    base: "vs-dark", inherit: true,
    rules: [
      { token: "keyword",  foreground: "a78bfa" },
      { token: "string",   foreground: "6ee7b7" },
      { token: "number",   foreground: "fbbf24" },
      { token: "comment",  foreground: "4b5563", fontStyle: "italic" },
      { token: "type",     foreground: "67e8f9" },
      { token: "function", foreground: "c4b5fd" },
    ],
    colors: {
      "editor.background":              "#0a0e1a",
      "editor.foreground":              "#e2e8f0",
      "editorLineNumber.foreground":    "#2d3748",
      "editor.lineHighlightBackground": "#1a2035",
      "editorCursor.foreground":        "#a78bfa",
      "editor.selectionBackground":     "#3730a350",
      "editorGutter.background":        "#080c18",
    },
  });
  monaco.editor.setTheme("coding-dark");
}

// ─── Solution Tab Content ─────────────────────────────────────────────────────
function SolutionPanel({ problem, language }) {
  const [showCode, setShowCode] = useState(false);
  const exp = problem.explanation;

  return (
    <div style={{ padding: "20px 20px 40px", overflowY: "auto", flex: 1 }}>
      {/* Approach Badge */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <div style={{ padding: "6px 14px", borderRadius: 20, background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.25)", display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 10 }}>⚡</span>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#a78bfa", letterSpacing: "0.06em" }}>
            {exp.approach}
          </span>
        </div>
      </div>

      {/* Complexity Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
        <div style={{ padding: "12px 14px", borderRadius: 10, background: "#0d1117", border: "1px solid rgba(74,222,128,0.15)" }}>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#334155", letterSpacing: "0.1em", marginBottom: 4 }}>TIME COMPLEXITY</p>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 15, color: "#4ade80", fontWeight: 700 }}>{exp.complexity.time}</p>
        </div>
        <div style={{ padding: "12px 14px", borderRadius: 10, background: "#0d1117", border: "1px solid rgba(251,191,36,0.15)" }}>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#334155", letterSpacing: "0.1em", marginBottom: 4 }}>SPACE COMPLEXITY</p>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 15, color: "#fbbf24", fontWeight: 700 }}>{exp.complexity.space}</p>
        </div>
      </div>

      {/* Step-by-Step */}
      <div style={{ marginBottom: 20 }}>
        <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#475569", letterSpacing: "0.1em", marginBottom: 12 }}>STEP-BY-STEP BREAKDOWN</p>
        {exp.steps.map((step, i) => (
          <div key={i} style={{ display: "flex", gap: 12, marginBottom: 12 }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.25)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#818cf8" }}>{i + 1}</span>
            </div>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#94a3b8", lineHeight: 1.65, margin: 0 }}>{step}</p>
          </div>
        ))}
      </div>

      {/* Key Insight */}
      <div style={{ marginBottom: 24, padding: "14px 16px", borderRadius: 10, background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.18)" }}>
        <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#92400e", letterSpacing: "0.08em", marginBottom: 6 }}>💡 KEY INSIGHT</p>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#d4a017", lineHeight: 1.65 }}>{exp.keyInsight}</p>
      </div>

      {/* Toggle Solution Code */}
      <button
        onClick={() => setShowCode(v => !v)}
        style={{
          width: "100%", padding: "10px 16px", borderRadius: 10,
          border: showCode ? "1px solid rgba(99,102,241,0.35)" : "1px solid rgba(255,255,255,0.1)",
          background: showCode ? "rgba(99,102,241,0.08)" : "rgba(255,255,255,0.03)",
          color: showCode ? "#a78bfa" : "#64748b",
          fontFamily: "'Space Mono', monospace", fontSize: 10, cursor: "pointer",
          letterSpacing: "0.06em", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          transition: "all 0.2s",
        }}
      >
        <span>{showCode ? "▾" : "▸"}</span>
        {showCode ? "HIDE SOLUTION CODE" : "REVEAL SOLUTION CODE"}
      </button>

      {showCode && (
        <div style={{ marginTop: 12, borderRadius: 10, overflow: "hidden", border: "1px solid rgba(99,102,241,0.2)" }}>
          <div style={{ padding: "8px 14px", background: "rgba(99,102,241,0.08)", borderBottom: "1px solid rgba(99,102,241,0.15)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#6366f1", letterSpacing: "0.08em" }}>
              OPTIMAL SOLUTION — {language.toUpperCase()}
            </span>
            <button
              onClick={() => navigator.clipboard.writeText(problem.solution[language])}
              style={{ padding: "3px 10px", borderRadius: 6, border: "1px solid rgba(99,102,241,0.25)", background: "transparent", color: "#6366f1", fontFamily: "'Space Mono', monospace", fontSize: 9, cursor: "pointer" }}
            >
              COPY
            </button>
          </div>
          <pre style={{
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: 12,
            color: "#c4b5fd", background: "#0a0e1a", padding: "16px", margin: 0,
            whiteSpace: "pre-wrap", wordBreak: "break-all", lineHeight: 1.7, maxHeight: 360, overflowY: "auto"
          }}>
            {problem.solution[language]}
          </pre>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CodingChallenge() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { slug }  = useParams();

  const problem = location.state?.problem;

  const [language, setLanguage]   = useState("python");
  const [code, setCode]           = useState(problem?.boilerplate?.python || "# Write your solution here\n");
  const [output, setOutput]       = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  const [fontSize, setFontSize]   = useState(14);
  const [isSaved, setIsSaved]     = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const editorRef = useRef(null);

  // Synchronized scroll refs
  const descScrollRef = useRef(null);

  if (!problem) {
    return (
      <div style={{ minHeight: "100vh", background: "#080a0f", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
        <p style={{ color: "#ef4444", fontFamily: "'DM Sans', sans-serif", fontSize: 16 }}>Problem not found.</p>
        <button onClick={() => navigate("/coding")}
          style={{ padding: "10px 24px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>
          Back to Problems
        </button>
      </div>
    );
  }

  const ds = DIFF_STYLE[problem.difficulty];

  const switchLanguage = (lang) => {
    setLanguage(lang);
    setCode(problem.boilerplate[lang] || "");
    setOutput(null);
    setIsSaved(false);
  };

  const handleEditorMount = (editor, monaco) => {
    editorRef.current = editor;
    defineTheme(monaco);
  };

  const runCode = async () => {
    setIsRunning(true);
    setOutput(null);
    setActiveTab("output");
    try {
      const res = await fetch(`${API_BASE}/execute/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
      });
      const data = await res.json();
      setOutput(data);
    } catch (err) {
      setOutput({ success: false, error: err.message, output: "" });
    } finally {
      setIsRunning(false);
    }
  };

  const resetCode = () => {
    setCode(problem.boilerplate[language] || "");
    setOutput(null);
    setIsSaved(false);
  };

  const saveCode = () => {
    localStorage.setItem(`code_${problem.slug}_${language}`, code);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const formatCode = () => {
    if (editorRef.current) {
      editorRef.current.getAction("editor.action.formatDocument")?.run();
    }
  };

  // Navigation between problems
  const allSlugs = ["two-sum","reverse-string","palindrome-number","fizzbuzz","valid-parentheses","max-subarray","climbing-stairs","best-time-to-buy-stock","merge-sorted-array","single-number","longest-substring","add-two-numbers","group-anagrams","binary-tree-level-order","number-of-islands","coin-change","top-k-frequent","rotate-matrix","product-of-array-except-self","lru-cache","median-of-two-sorted-arrays","trapping-rain-water","word-ladder","serialize-deserialize-tree","sliding-window-maximum","merge-k-sorted-lists","longest-valid-parentheses","regular-expression-matching","edit-distance","find-median-from-data-stream"];
  const currentIdx = allSlugs.indexOf(problem.slug);
  const hasPrev = currentIdx > 0;
  const hasNext = currentIdx < allSlugs.length - 1;

  const TABS = [
    { id: "description", label: "Description", icon: "≡" },
    { id: "solution",    label: "Solution",    icon: "✦" },
    { id: "output",      label: "Output",      icon: "▶", showDot: !!output },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080a0f; overflow: hidden; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 4px; }
        code { background: rgba(99,102,241,0.15); color: #a5b4fc; padding: 1px 5px; border-radius: 4px; font-size: 12px; font-family: 'Space Mono', monospace; }

        .action-btn {
          display: flex; align-items: center; gap: 6px;
          padding: 6px 12px; border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.09);
          background: rgba(255,255,255,0.03);
          color: #64748b; font-family: 'Space Mono', monospace;
          font-size: 10px; cursor: pointer; letter-spacing: 0.04em;
          transition: all 0.18s; white-space: nowrap;
        }
        .action-btn:hover { background: rgba(255,255,255,0.07); color: #94a3b8; border-color: rgba(255,255,255,0.15); }
        .action-btn.danger:hover { color: #f87171; border-color: rgba(248,113,113,0.3); background: rgba(248,113,113,0.06); }
        .action-btn.success { color: #4ade80 !important; border-color: rgba(74,222,128,0.3) !important; background: rgba(74,222,128,0.06) !important; }
        .action-btn.active-lang { background: #4f46e5 !important; border-color: #4f46e5 !important; color: #fff !important; }

        .tab-pill {
          display: flex; align-items: center; gap: 6px;
          padding: 7px 16px; border-radius: 8px;
          border: 1px solid transparent;
          background: transparent; color: #475569;
          font-family: 'Space Mono', monospace; font-size: 10px;
          cursor: pointer; letter-spacing: 0.05em;
          transition: all 0.18s;
        }
        .tab-pill:hover { color: #94a3b8; background: rgba(255,255,255,0.04); }
        .tab-pill.active {
          color: #a78bfa; background: rgba(99,102,241,0.1);
          border-color: rgba(99,102,241,0.25);
        }
        .tab-pill.solution-active {
          color: #fbbf24; background: rgba(251,191,36,0.08);
          border-color: rgba(251,191,36,0.22);
        }

        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes ping { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.5);opacity:0.5} }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        .fade-in { animation: fadeIn 0.2s ease; }

        .run-btn {
          display: flex; align-items: center; gap: 8px;
          padding: 7px 20px; border-radius: 9px;
          border: none; cursor: pointer; font-weight: 700;
          font-family: 'Space Mono', monospace; font-size: 11px;
          letter-spacing: 0.06em; transition: all 0.2s;
          background: linear-gradient(135deg,#6366f1,#8b5cf6);
          color: #fff; position: relative; overflow: hidden;
        }
        .run-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 20px rgba(99,102,241,0.4); }
        .run-btn:active { transform: translateY(0); }
        .run-btn:disabled { background: #1e293b; color: #475569; cursor: not-allowed; transform: none; box-shadow: none; }

        .nav-prob-btn {
          display: flex; align-items: center; gap: 5px;
          padding: 5px 12px; border-radius: 7px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03); color: #475569;
          font-family: 'Space Mono', monospace; font-size: 10px;
          cursor: pointer; transition: all 0.15s;
        }
        .nav-prob-btn:hover:not(:disabled) { color: #94a3b8; background: rgba(255,255,255,0.06); }
        .nav-prob-btn:disabled { opacity: 0.3; cursor: not-allowed; }
      `}</style>

      <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: "#080a0f", color: "#e2e8f0", fontFamily: "'DM Sans', sans-serif" }}>

        {/* ── TOP BAR ─────────────────────────────────────────────────────── */}
        <div style={{ height: 52, borderBottom: "1px solid rgba(255,255,255,0.07)", background: "#060a14", display: "flex", alignItems: "center", gap: 8, padding: "0 12px", flexShrink: 0, overflow: "hidden" }}>

          {/* Back */}
          <button onClick={() => navigate("/coding")} className="action-btn" style={{ gap: 4 }}>
            ← List
          </button>

          {/* Window dots */}
          <div style={{ display: "flex", gap: 4, marginLeft: 2, marginRight: 4 }}>
            {["#ef4444","#fbbf24","#4ade80"].map(c => (
              <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c, opacity: 0.65 }} />
            ))}
          </div>

          {/* Problem # + title */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: "0 1 auto" }}>
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#334155", flexShrink: 0 }}>
              {String(problem.id).padStart(2,"0")}.
            </span>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 220 }}>
              {problem.title}
            </span>
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, padding: "2px 8px", borderRadius: 20, background: ds.bg, color: ds.color, border: `1px solid ${ds.border}`, flexShrink: 0 }}>
              {problem.difficulty}
            </span>
          </div>

          {/* Prev / Next problem */}
          <div style={{ display: "flex", gap: 3, marginLeft: 4 }}>
            <button className="nav-prob-btn" disabled={!hasPrev}
              onClick={() => navigate(`/coding/${allSlugs[currentIdx-1]}`, { state: { problem: null } })}>
              ‹ Prev
            </button>
            <button className="nav-prob-btn" disabled={!hasNext}
              onClick={() => navigate(`/coding/${allSlugs[currentIdx+1]}`, { state: { problem: null } })}>
              Next ›
            </button>
          </div>

          <div style={{ flex: 1 }} />

          {/* Font size */}
          <div style={{ display: "flex", gap: 2 }}>
            {[12, 14, 16].map(size => (
              <button key={size} onClick={() => setFontSize(size)}
                style={{ width: 26, height: 26, borderRadius: 6, border: `1px solid ${fontSize === size ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.07)"}`, background: fontSize === size ? "rgba(99,102,241,0.15)" : "transparent", color: fontSize === size ? "#a78bfa" : "#334155", fontFamily: "'Space Mono', monospace", fontSize: 9, cursor: "pointer", transition: "all 0.15s" }}>
                {size}
              </button>
            ))}
          </div>

          {/* Language toggle */}
          <div style={{ display: "flex", gap: 2, padding: 3, borderRadius: 9, background: "#0d1117", border: "1px solid rgba(255,255,255,0.07)" }}>
            {["python", "java"].map(lang => (
              <button key={lang} onClick={() => switchLanguage(lang)}
                className={`action-btn${language === lang ? " active-lang" : ""}`}
                style={{ border: "none", borderRadius: 6, padding: "4px 12px" }}>
                {lang === "python" ? "🐍 Py" : "☕ Java"}
              </button>
            ))}
          </div>

          {/* Format */}
          <button onClick={formatCode} className="action-btn" title="Auto-format code">
            ⌥ Format
          </button>

          {/* Save */}
          <button onClick={saveCode} className={`action-btn${isSaved ? " success" : ""}`} title="Save to local storage">
            {isSaved ? "✓ Saved!" : "⊞ Save"}
          </button>

          {/* Reset */}
          <button onClick={resetCode} className="action-btn danger" title="Reset to boilerplate">
            ↺ Reset
          </button>

          {/* Run */}
          <button onClick={runCode} disabled={isRunning} className="run-btn">
            {isRunning
              ? <><div style={{ width: 11, height: 11, borderRadius: "50%", border: "2px solid #6366f1", borderTopColor: "transparent", animation: "spin 1s linear infinite" }} /> Running</>
              : <><span>▶</span> Run Code</>
            }
          </button>
        </div>

        {/* ── MAIN SPLIT ──────────────────────────────────────────────────── */}
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "380px 1fr", overflow: "hidden" }}>

          {/* ── LEFT PANEL ─────────────────────────────────────────────────── */}
          <div style={{ borderRight: "1px solid rgba(255,255,255,0.07)", display: "flex", flexDirection: "column", background: "#060a14", overflow: "hidden" }}>

            {/* Tab pills */}
            <div style={{ padding: "8px 10px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", gap: 4, flexShrink: 0 }}>
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`tab-pill${activeTab === tab.id ? (tab.id === "solution" ? " solution-active" : " active") : ""}`}
                >
                  <span style={{ fontSize: 11 }}>{tab.icon}</span>
                  {tab.label}
                  {tab.showDot && (
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: output?.success ? "#4ade80" : "#f87171", display: "inline-block" }} />
                  )}
                </button>
              ))}
            </div>

            {/* ── DESCRIPTION TAB ── */}
            {activeTab === "description" && (
              <div ref={descScrollRef} className="fade-in" style={{ flex: 1, overflowY: "auto", padding: "20px 20px 40px" }}>
                {/* Header */}
                <div style={{ marginBottom: 16 }}>
                  <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 18, fontWeight: 700, color: "#fff", marginBottom: 8 }}>
                    {problem.title}
                  </h2>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, padding: "3px 9px", borderRadius: 20, background: ds.bg, color: ds.color, border: `1px solid ${ds.border}` }}>{problem.difficulty}</span>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, padding: "3px 9px", borderRadius: 20, background: "rgba(255,255,255,0.05)", color: "#64748b" }}>{problem.category}</span>
                    {problem.tags.map(t => (
                      <span key={t} style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, padding: "3px 9px", borderRadius: 20, background: "rgba(99,102,241,0.08)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.15)" }}>{t}</span>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#cbd5e1", lineHeight: 1.75, marginBottom: 20 }}
                  dangerouslySetInnerHTML={{ __html: problem.description.replace(/\n/g, "<br/>") }} />

                {/* Examples */}
                <div style={{ marginBottom: 20 }}>
                  {problem.examples.map((ex, i) => (
                    <div key={i} style={{ marginBottom: 12, padding: "14px 16px", borderRadius: 10, background: "#0d1117", border: "1px solid rgba(255,255,255,0.07)" }}>
                      <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#475569", letterSpacing: "0.08em", marginBottom: 8 }}>EXAMPLE {i + 1}</p>
                      <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, marginBottom: 4 }}>
                        <span style={{ color: "#475569" }}>Input:  </span>
                        <span style={{ color: "#67e8f9" }}>{ex.input}</span>
                      </p>
                      <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, marginBottom: ex.explanation ? 4 : 0 }}>
                        <span style={{ color: "#475569" }}>Output: </span>
                        <span style={{ color: "#4ade80" }}>{ex.output}</span>
                      </p>
                      {ex.explanation && <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#475569", marginTop: 6 }}>{ex.explanation}</p>}
                    </div>
                  ))}
                </div>

                {/* Constraints */}
                <div style={{ marginBottom: 20 }}>
                  <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#475569", letterSpacing: "0.1em", marginBottom: 10 }}>CONSTRAINTS</p>
                  {problem.constraints.map((c, i) => (
                    <p key={i} style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#64748b", marginBottom: 4 }}>• {c}</p>
                  ))}
                </div>

                {/* Hint */}
                {problem.hint && (
                  <div style={{ padding: "14px 16px", borderRadius: 10, background: "rgba(99,102,241,0.07)", border: "1px solid rgba(99,102,241,0.2)", marginBottom: 20 }}>
                    <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#6366f1", letterSpacing: "0.08em", marginBottom: 6 }}>💡 HINT</p>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#94a3b8", lineHeight: 1.6 }}>{problem.hint}</p>
                  </div>
                )}

                {/* CTA to solution */}
                <button
                  onClick={() => setActiveTab("solution")}
                  style={{ width: "100%", padding: "10px 0", borderRadius: 10, border: "1px dashed rgba(251,191,36,0.25)", background: "rgba(251,191,36,0.04)", color: "#92701a", fontFamily: "'Space Mono', monospace", fontSize: 10, cursor: "pointer", letterSpacing: "0.06em", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(251,191,36,0.45)"; e.currentTarget.style.color = "#d4a017"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(251,191,36,0.25)"; e.currentTarget.style.color = "#92701a"; }}
                >
                  ✦ View Solution & Explanation
                </button>
              </div>
            )}

            {/* ── SOLUTION TAB ── */}
            {activeTab === "solution" && (
              <div className="fade-in" style={{ flex: 1, overflowY: "auto" }}>
                <SolutionPanel problem={problem} language={language} />
              </div>
            )}

            {/* ── OUTPUT TAB ── */}
            {activeTab === "output" && (
              <div className="fade-in" style={{ flex: 1, overflowY: "auto", padding: 20 }}>
                {!output && !isRunning && (
                  <div style={{ textAlign: "center", paddingTop: 60 }}>
                    <div style={{ fontSize: 36, marginBottom: 12, opacity: 0.3 }}>▶</div>
                    <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#334155" }}>
                      Write your code and click
                    </p>
                    <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#4f46e5", marginTop: 4 }}>
                      RUN CODE to execute
                    </p>
                  </div>
                )}

                {isRunning && (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: 60, gap: 16 }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      {[0,1,2].map(i => (
                        <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "#6366f1", animation: `ping 1.2s ${i*0.2}s infinite` }} />
                      ))}
                    </div>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#818cf8" }}>Executing…</span>
                  </div>
                )}

                {output && (
                  <div>
                    {/* Status banner */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, padding: "10px 14px", borderRadius: 10, background: output.success ? "rgba(74,222,128,0.08)" : "rgba(248,113,113,0.08)", border: `1px solid ${output.success ? "rgba(74,222,128,0.2)" : "rgba(248,113,113,0.2)"}` }}>
                      <span style={{ fontSize: 16 }}>{output.success ? "✓" : "✗"}</span>
                      <div>
                        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: output.success ? "#4ade80" : "#f87171", fontWeight: 700 }}>
                          {output.success ? "Executed Successfully" : "Execution Failed"}
                        </span>
                        {output.execution_time && (
                          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#475569", marginLeft: 10 }}>
                            {output.execution_time}ms
                          </span>
                        )}
                      </div>
                    </div>

                    {output.output && (
                      <div style={{ marginBottom: 14 }}>
                        <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#334155", letterSpacing: "0.1em", marginBottom: 8 }}>STDOUT</p>
                        <pre style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: "#4ade80", background: "#0a0e1a", padding: "12px 14px", borderRadius: 10, border: "1px solid rgba(74,222,128,0.15)", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
                          {output.output}
                        </pre>
                      </div>
                    )}

                    {output.error && (
                      <div>
                        <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#334155", letterSpacing: "0.1em", marginBottom: 8 }}>STDERR</p>
                        <pre style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: "#f87171", background: "#0a0e1a", padding: "12px 14px", borderRadius: 10, border: "1px solid rgba(248,113,113,0.15)", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
                          {output.error}
                        </pre>
                      </div>
                    )}

                    {/* Re-run shortcut */}
                    <button onClick={() => { setActiveTab("description"); }} style={{ marginTop: 16, width: "100%", padding: "8px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.07)", background: "transparent", color: "#475569", fontFamily: "'Space Mono', monospace", fontSize: 10, cursor: "pointer" }}>
                      ← Back to Description
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── RIGHT: CODE EDITOR ──────────────────────────────────────────── */}
          <div style={{ display: "flex", flexDirection: "column", background: "#0a0e1a", overflow: "hidden" }}>
            {/* Editor header bar */}
            <div style={{ height: 36, borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", padding: "0 14px", gap: 10, flexShrink: 0, background: "#080c18" }}>
              {/* File tab */}
              <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "0 12px", height: "100%", borderRight: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.03)" }}>
                <span style={{ fontSize: 9 }}>{language === "python" ? "🐍" : "☕"}</span>
                <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#64748b" }}>
                  solution.{language === "python" ? "py" : "java"}
                </span>
              </div>

              <div style={{ flex: 1 }} />

              {/* Keyboard shortcuts hint */}
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#1e293b" }}>
                {language === "python" ? "Python 3.11" : "Java 17"} · Ctrl+S to save · Shift+Alt+F to format
              </span>
            </div>

            {/* Monaco Editor */}
            <div style={{ flex: 1, overflow: "hidden" }}>
              <Editor
                height="100%"
                language={language}
                value={code}
                onChange={val => setCode(val || "")}
                onMount={handleEditorMount}
                theme="coding-dark"
                options={{ ...MONACO_OPTIONS, fontSize }}
              />
            </div>

            {/* ── BOTTOM STATUS BAR ── */}
            <div style={{ height: 26, borderTop: "1px solid rgba(255,255,255,0.05)", background: "#060810", display: "flex", alignItems: "center", padding: "0 14px", gap: 12, flexShrink: 0 }}>
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#1e293b" }}>
                {language === "python" ? "🐍 Python" : "☕ Java"}
              </span>
              <span style={{ color: "#0f172a", fontSize: 9 }}>|</span>
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#1e293b" }}>
                UTF-8
              </span>
              <span style={{ color: "#0f172a", fontSize: 9 }}>|</span>
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#1e293b" }}>
                {code.split("\n").length} lines
              </span>
              <div style={{ flex: 1 }} />
              {/* Difficulty indicator */}
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: ds.color, opacity: 0.6 }}>
                ● {problem.difficulty}
              </span>
              <span style={{ color: "#0f172a", fontSize: 9 }}>|</span>
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#1e293b" }}>
                {problem.acceptance} acceptance
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

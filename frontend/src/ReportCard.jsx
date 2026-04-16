import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8000/api";

// ─── Score Gauge ───────────────────────────────────────────────────────────
function ScoreGauge({ label, score }) {
  const s = score || 0;
  const pct = Math.round((s / 10) * 100);
  const color = pct >= 75 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444";
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r={radius} fill="none" stroke="#1e293b" strokeWidth="5" />
        <circle cx="36" cy="36" r={radius} fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 36 36)"
          style={{ transition: "stroke-dashoffset 1s ease" }} />
        <text x="36" y="40" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold"
          fontFamily="monospace">{s.toFixed(1)}</text>
      </svg>
      <span style={{ color: "#64748b", fontSize: 11, textAlign: "center", lineHeight: 1.3, maxWidth: 72 }}>{label}</span>
    </div>
  );
}

// ─── Verdict Badge ─────────────────────────────────────────────────────────
function VerdictBadge({ verdict }) {
  const map = {
    "Strong Hire": { bg: "#052e16", color: "#4ade80", icon: "🚀" },
    "Hire":        { bg: "#042f2e", color: "#2dd4bf", icon: "✓" },
    "On the Fence":{ bg: "#292524", color: "#fbbf24", icon: "⚖" },
    "No Hire":     { bg: "#2d1515", color: "#f87171", icon: "✗" },
  };
  const style = map[verdict] || map["On the Fence"];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 18px", borderRadius: 999, fontSize: 14, fontWeight: 700, backgroundColor: style.bg, color: style.color, border: `1px solid ${style.color}40` }}>
      {style.icon} {verdict}
    </span>
  );
}

// ─── Build report locally from evaluations (no backend needed) ────────────
function buildLocalReport(allEvaluations, roleName) {
  if (!allEvaluations?.length) return null;

  const scores = allEvaluations.map((e) => e.evaluation?.overall_score || 0);
  const techScores = allEvaluations.map((e) => e.evaluation?.technical_score || 0);
  const commScores = allEvaluations.map((e) => e.evaluation?.communication_score || 0);
  const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;

  const overall = avg(scores);
  const technical = avg(techScores);
  const communication = avg(commScores);

  const rec =
    overall >= 8 ? "Strong Hire" :
    overall >= 6.5 ? "Hire" :
    overall >= 5 ? "On the Fence" : "No Hire";

  // Collect all strengths and improvements across answers
  const allStrengths = allEvaluations.flatMap((e) => e.evaluation?.strengths || []);
  const allImprovements = allEvaluations.flatMap((e) => e.evaluation?.improvements || []);

  return {
    overall_score: overall,
    hire_recommendation: rec,
    executive_summary: `The candidate completed ${allEvaluations.length} questions for the ${roleName || "Software Engineer"} role, achieving an average score of ${overall.toFixed(1)}/10. Technical performance averaged ${technical.toFixed(1)}/10 and communication averaged ${communication.toFixed(1)}/10.`,
    top_strengths: [...new Set(allStrengths)].slice(0, 4),
    critical_gaps: [...new Set(allImprovements)].slice(0, 4),
    technical_rating: technical >= 8 ? "Exceptional" : technical >= 6.5 ? "Proficient" : technical >= 5 ? "Developing" : "Insufficient",
    communication_rating: communication >= 8 ? "Exceptional" : communication >= 6.5 ? "Proficient" : communication >= 5 ? "Developing" : "Insufficient",
    next_steps: rec === "Strong Hire"
      ? "Excellent performance — move to final round. Consider for senior-level discussions."
      : rec === "Hire"
      ? "Strong candidate. Recommended for technical deep-dive round. Focus on system design."
      : rec === "On the Fence"
      ? "Borderline performance. Consider a follow-up technical screen before deciding."
      : "Significant gaps identified. Recommend additional preparation before re-interview.",
    scorecard: {
      problem_solving: avg(scores),
      technical_knowledge: technical,
      communication: communication,
      culture_fit: avg(commScores.map((s) => Math.min(s + 0.5, 10))),
    },
  };
}

// ─── Main Component ────────────────────────────────────────────────────────
export default function ReportCard() {
  // ✅ Read everything from React Router location state
  const location = useLocation();
  const navigate = useNavigate();

  const { role, sessionId, allEvaluations } = location.state || {};
  const roleName = role?.title || role?.name || "Software Engineer";

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const reportRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      // If session is a mock or missing, skip backend entirely
      const isMock = !sessionId || String(sessionId).startsWith("mock-");

      if (!isMock) {
        try {
          // Try GET first (report may already exist)
          const getRes = await fetch(`${API_BASE}/report/${sessionId}/`);
          if (getRes.ok) {
            const data = await getRes.json();
            setReport(data.report);
            setLoading(false);
            return;
          }
          // Try generating via POST
          const postRes = await fetch(`${API_BASE}/report/${sessionId}/`, { method: "POST" });
          if (postRes.ok) {
            const data = await postRes.json();
            setReport(data.report);
            setLoading(false);
            return;
          }
        } catch {
          // Backend unavailable — fall through to local report
        }
      }

      // ✅ Always fall back to local report built from evaluation data
      const local = buildLocalReport(allEvaluations, roleName);
      setReport(local);
      setLoading(false);
    };

    load();
  }, [sessionId]);

  const downloadReport = () => {
    if (!report) return;
    const lines = [
      "INTERVIEW REPORT CARD",
      "=====================",
      `Role: ${roleName}`,
      `Date: ${new Date().toLocaleDateString()}`,
      `Session: ${sessionId || "local"}`,
      "",
      `OVERALL SCORE: ${report.overall_score?.toFixed(1)}/10`,
      `RECOMMENDATION: ${report.hire_recommendation}`,
      "",
      "EXECUTIVE SUMMARY",
      "-----------------",
      report.executive_summary,
      "",
      "TOP STRENGTHS",
      "-------------",
      ...(report.top_strengths || []).map((s, i) => `${i + 1}. ${s}`),
      "",
      "AREAS TO IMPROVE",
      "----------------",
      ...(report.critical_gaps || []).map((g, i) => `${i + 1}. ${g}`),
      "",
      "RATINGS",
      "-------",
      `Technical: ${report.technical_rating}`,
      `Communication: ${report.communication_rating}`,
      "",
      "SCORECARD",
      "---------",
      `Problem Solving:     ${report.scorecard?.problem_solving?.toFixed(1)}/10`,
      `Technical Knowledge: ${report.scorecard?.technical_knowledge?.toFixed(1)}/10`,
      `Communication:       ${report.scorecard?.communication?.toFixed(1)}/10`,
      `Culture Fit:         ${report.scorecard?.culture_fit?.toFixed(1)}/10`,
      "",
      "NEXT STEPS",
      "----------",
      report.next_steps,
    ].join("\n");

    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines], { type: "text/plain" }));
    a.download = `interview-report-${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "radial-gradient(ellipse at top, #0f172a 0%, #020617 100%)", gap: 16 }}>
        <div style={{ width: 40, height: 40, borderRadius: "50%", border: "3px solid #6366f1", borderTopColor: "transparent", animation: "spin 1s linear infinite" }} />
        <p style={{ color: "#64748b", fontFamily: "'DM Sans', sans-serif" }}>Generating your report card…</p>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  // Guard: no data at all (user navigated here directly)
  if (!report) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "radial-gradient(ellipse at top, #0f172a 0%, #020617 100%)", gap: 16, padding: 24 }}>
        <p style={{ color: "#94a3b8", fontFamily: "'DM Sans', sans-serif", textAlign: "center" }}>
          No report data found. Please complete an interview first.
        </p>
        <button onClick={() => navigate("/")}
          style={{ padding: "12px 28px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 14 }}>
          ← Back to Home
        </button>
      </div>
    );
  }

  const sc = report.scorecard || {};

  return (
    <div style={{ minHeight: "100vh", padding: "48px 20px", fontFamily: "'DM Sans', sans-serif", background: "radial-gradient(ellipse at top, #0f172a 0%, #020617 100%)", color: "#e2e8f0" }}>
      <div style={{ maxWidth: 680, margin: "0 auto" }} ref={reportRef}>

        {/* Hero score */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontFamily: "monospace", fontWeight: 900, fontSize: 68, lineHeight: 1, marginBottom: 12, background: "linear-gradient(135deg,#6366f1,#8b5cf6,#06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            {report.overall_score?.toFixed(1)}
            <span style={{ fontSize: 28, WebkitTextFillColor: "#334155" }}>/10</span>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "#fff", marginBottom: 8 }}>Interview Complete</h1>
          <p style={{ color: "#475569", fontSize: 14, marginBottom: 16 }}>
            {roleName} · {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
          <VerdictBadge verdict={report.hire_recommendation} />
        </div>

        {/* Executive Summary */}
        <Section style={{ marginBottom: 14 }}>
          <SectionLabel color="#818cf8">Executive Summary</SectionLabel>
          <p style={{ color: "#94a3b8", lineHeight: 1.7, margin: 0, fontSize: 15 }}>{report.executive_summary}</p>
        </Section>

        {/* Scorecard */}
        <Section style={{ marginBottom: 14 }}>
          <SectionLabel color="#818cf8">Performance Scorecard</SectionLabel>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 20 }}>
            <ScoreGauge label="Problem Solving" score={sc.problem_solving} />
            <ScoreGauge label="Technical" score={sc.technical_knowledge} />
            <ScoreGauge label="Communication" score={sc.communication} />
            <ScoreGauge label="Culture Fit" score={sc.culture_fit} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", paddingTop: 16, borderTop: "1px solid #1e293b" }}>
            {[["Technical", report.technical_rating], ["Communication", report.communication_rating]].map(([l, v]) => (
              <div key={l} style={{ textAlign: "center" }}>
                <p style={{ color: "#475569", fontSize: 11, margin: "0 0 4px" }}>{l}</p>
                <p style={{ color: "#fff", fontWeight: 600, fontSize: 14, margin: 0 }}>{v}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Strengths & Gaps */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          <Section style={{ border: "1px solid #166534" }}>
            <SectionLabel color="#4ade80">Top Strengths</SectionLabel>
            {(report.top_strengths || []).length === 0
              ? <p style={{ color: "#334155", fontSize: 13, margin: 0 }}>Complete more questions for detailed feedback.</p>
              : (report.top_strengths || []).map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                  <span style={{ color: "#4ade80", marginTop: 2, flexShrink: 0 }}>✓</span>
                  <span style={{ color: "#94a3b8", fontSize: 13, lineHeight: 1.4 }}>{s}</span>
                </div>
              ))}
          </Section>
          <Section style={{ border: "1px solid #92400e" }}>
            <SectionLabel color="#fbbf24">Areas to Improve</SectionLabel>
            {(report.critical_gaps || []).length === 0
              ? <p style={{ color: "#334155", fontSize: 13, margin: 0 }}>No specific gaps identified.</p>
              : (report.critical_gaps || []).map((g, i) => (
                <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                  <span style={{ color: "#fbbf24", marginTop: 2, flexShrink: 0 }}>→</span>
                  <span style={{ color: "#94a3b8", fontSize: 13, lineHeight: 1.4 }}>{g}</span>
                </div>
              ))}
          </Section>
        </div>

        {/* Per-question breakdown */}
        {allEvaluations?.length > 0 && (
          <Section style={{ marginBottom: 14 }}>
            <SectionLabel color="#818cf8">Question Breakdown</SectionLabel>
            {allEvaluations.map((item, i) => {
              const s = item.evaluation?.overall_score || 0;
              const color = s >= 8 ? "#10b981" : s >= 5 ? "#f59e0b" : "#ef4444";
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                  <span style={{ color: "#334155", fontSize: 12, width: 18, flexShrink: 0, fontFamily: "monospace" }}>{i + 1}</span>
                  <span style={{ flex: 1, color: "#64748b", fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.question}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, width: 90, flexShrink: 0 }}>
                    <div style={{ flex: 1, height: 4, background: "#1e293b", borderRadius: 99, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${s * 10}%`, backgroundColor: color, borderRadius: 99 }} />
                    </div>
                    <span style={{ color, fontSize: 12, fontFamily: "monospace", width: 28 }}>{s.toFixed(1)}</span>
                  </div>
                </div>
              );
            })}
          </Section>
        )}

        {/* Next Steps */}
        <Section style={{ marginBottom: 24 }}>
          <SectionLabel color="#818cf8">Next Steps</SectionLabel>
          <p style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.7, margin: 0 }}>{report.next_steps}</p>
        </Section>

        {/* Action buttons */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <button onClick={downloadReport}
            style={{ padding: 16, borderRadius: 14, border: "1px solid #1e293b", background: "#080d18", color: "#64748b", fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            ↓ Download Report
          </button>
          <button onClick={() => navigate("/")}
            style={{ padding: 16, borderRadius: 14, border: "none", cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 14, color: "#fff", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", boxShadow: "0 0 24px rgba(99,102,241,0.3)" }}>
            New Interview →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Small helpers ─────────────────────────────────────────────────────────
function Section({ children, style = {} }) {
  return (
    <div style={{ background: "#070e1c", border: "1px solid #0f172a", borderRadius: 18, padding: "20px 22px", ...style }}>
      {children}
    </div>
  );
}

function SectionLabel({ children, color = "#818cf8" }) {
  return (
    <div style={{ color, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>
      {children}
    </div>
  );
}
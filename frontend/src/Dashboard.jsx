import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

// --- Data Objects (Kept exactly as provided) ---
const roles = [
  { id: 1, title: "Full Stack Developer", icon: "⬡", questions: 6, difficulty: "Advanced", tags: ["React", "Node.js", "SQL"], color: "#00D4FF", accent: "#0099BB" },
  { id: 2, title: "Data Scientist", icon: "◈", questions: 5, difficulty: "Expert", tags: ["Python", "ML", "Stats"], color: "#FF6B6B", accent: "#CC4444" },
  { id: 3, title: "DevOps Engineer", icon: "⬢", questions: 6, difficulty: "Advanced", tags: ["Docker", "K8s", "CI/CD"], color: "#4ECDC4", accent: "#2EAD9F" },
  { id: 4, title: "Backend Engineer", icon: "◆", questions: 5, difficulty: "Intermediate", tags: ["APIs", "DBs", "Caching"], color: "#FFE66D", accent: "#CCB830" },
  { id: 5, title: "Machine Learning Engineer", icon: "◉", questions: 6, difficulty: "Expert", tags: ["PyTorch", "MLOps", "NLP"], color: "#A8E6CF", accent: "#5CB88A" },
  { id: 6, title: "Frontend Engineer", icon: "◇", questions: 5, difficulty: "Intermediate", tags: ["CSS", "React", "Performance"], color: "#DDA0F5", accent: "#9B4FC8" },
  { id: 7, title: "Cloud Architect", icon: "⬟", questions: 6, difficulty: "Expert", tags: ["AWS", "Azure", "GCP"], color: "#FFB347", accent: "#CC7A10" },
  { id: 8, title: "Security Engineer", icon: "◈", questions: 5, difficulty: "Advanced", tags: ["Pentest", "OWASP", "Auth"], color: "#FF8B94", accent: "#CC3344" },
  { id: 9, title: "Product Manager", icon: "⬡", questions: 5, difficulty: "Intermediate", tags: ["Strategy", "Metrics", "UX"], color: "#B5EAD7", accent: "#4AAD88" },
  { id: 10, title: "AI/LLM Engineer", icon: "◉", questions: 6, difficulty: "Expert", tags: ["LangChain", "RAG", "Evals"], color: "#C7CEEA", accent: "#5A6BB5" },
];

const difficultyBadge = {
  Intermediate: { bg: "rgba(78,205,196,0.15)", text: "#4ECDC4", border: "rgba(78,205,196,0.3)" },
  Advanced: { bg: "rgba(255,107,107,0.15)", text: "#FF8B8B", border: "rgba(255,107,107,0.3)" },
  Expert: { bg: "rgba(221,160,245,0.15)", text: "#DDA0F5", border: "rgba(221,160,245,0.3)" },
};

// --- Sub-components (Kept exactly as provided) ---
function RoleCard({ role, index, onSelect }) {
  const [hovered, setHovered] = useState(false);
  const badge = difficultyBadge[role.difficulty];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={() => onSelect(role)}
      style={{
        position: "relative", cursor: "pointer", borderRadius: "16px",
        background: hovered ? `linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.03) 100%)` : `rgba(255,255,255,0.03)`,
        border: `1px solid ${hovered ? role.color + "55" : "rgba(255,255,255,0.08)"}`,
        padding: "28px 24px", transition: "border-color 0.3s ease, background 0.3s ease", overflow: "hidden",
      }}
    >
      <motion.div
        animate={{ opacity: hovered ? 1 : 0 }} transition={{ duration: 0.3 }}
        style={{ position: "absolute", top: "-40px", left: "-40px", width: "180px", height: "180px", borderRadius: "50%", background: `radial-gradient(circle, ${role.color}22 0%, transparent 70%)`, pointerEvents: "none" }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
        <motion.div
          animate={{ scale: hovered ? 1.15 : 1, rotate: hovered ? 15 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          style={{ fontSize: "28px", color: role.color, lineHeight: 1, filter: hovered ? `drop-shadow(0 0 8px ${role.color})` : "none" }}
        >
          {role.icon}
        </motion.div>
        <span style={{ fontSize: "10px", fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em", padding: "4px 10px", borderRadius: "20px", background: badge.bg, color: badge.text, border: `1px solid ${badge.border}`, textTransform: "uppercase" }}>
          {role.difficulty}
        </span>
      </div>
      <h3 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "17px", fontWeight: 600, color: hovered ? "#ffffff" : "#e2e8f0", marginBottom: "8px", transition: "color 0.2s", lineHeight: 1.3 }}>
        {role.title}
      </h3>
      <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: role.color, marginBottom: "18px", opacity: 0.8 }}>
        {role.questions} interview stages
      </p>
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "20px" }}>
        {role.tags.map((tag) => (
          <span key={tag} style={{ fontSize: "10px", fontFamily: "'Space Mono', monospace", padding: "3px 8px", borderRadius: "4px", background: "rgba(255,255,255,0.06)", color: "#94a3b8", border: "1px solid rgba(255,255,255,0.1)" }}>
            {tag}
          </span>
        ))}
      </div>
      <motion.div
        animate={{ x: hovered ? 4 : 0 }} transition={{ duration: 0.2 }}
        style={{ display: "flex", alignItems: "center", gap: "8px", fontFamily: "'Space Mono', monospace", fontSize: "11px", color: role.color, letterSpacing: "0.05em" }}
      >
        <span>START INTERVIEW</span>
        <motion.span animate={{ x: hovered ? 4 : 0 }} transition={{ duration: 0.2 }}>→</motion.span>
      </motion.div>
    </motion.div>
  );
}

function ModalOverlay({ role, onClose, onBegin }) {
  if (!role) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          onClick={(e) => e.stopPropagation()}
          style={{ background: "#0f1117", border: `1px solid ${role.color}44`, borderRadius: "20px", padding: "40px", maxWidth: "480px", width: "100%", position: "relative", boxShadow: `0 0 60px ${role.color}22` }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
            <span style={{ fontSize: "36px", color: role.color, filter: `drop-shadow(0 0 12px ${role.color})` }}>{role.icon}</span>
            <div>
              <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "22px", fontWeight: 700, color: "#fff" }}>{role.title}</h2>
              <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: role.color, marginTop: "4px" }}>
                {role.questions} questions · {role.difficulty}
              </p>
            </div>
          </div>

          <p style={{ color: "#94a3b8", fontSize: "14px", lineHeight: 1.7, marginBottom: "28px", fontFamily: "'DM Sans', sans-serif" }}>
            You're about to enter an AI-powered mock interview for{" "}
            <strong style={{ color: "#e2e8f0" }}>{role.title}</strong>. Answer each question via voice
            recording. Our AI will evaluate your responses in real-time.
          </p>

          <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", padding: "16px 20px", marginBottom: "28px" }}>
            <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: "#64748b", marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Evaluation Criteria
            </p>
            {["Technical Accuracy", "Communication Clarity", "Depth of Knowledge", "Problem-Solving"].map((item) => (
              <div key={item} style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: role.color, flexShrink: 0 }} />
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#cbd5e1" }}>{item}</span>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <button
              onClick={onClose}
              style={{ flex: 1, padding: "12px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.12)", background: "transparent", color: "#64748b", fontFamily: "'Space Mono', monospace", fontSize: "12px", cursor: "pointer", letterSpacing: "0.05em" }}
            >
              CANCEL
            </button>
            <button
              onClick={() => onBegin(role)}
              style={{ flex: 2, padding: "12px", borderRadius: "10px", border: "none", background: `linear-gradient(135deg, ${role.color}, ${role.accent})`, color: "#000", fontFamily: "'Space Mono', monospace", fontSize: "12px", cursor: "pointer", fontWeight: 700, letterSpacing: "0.05em", boxShadow: `0 4px 20px ${role.color}44` }}
            >
              BEGIN INTERVIEW →
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// --- Dashboard Export ---
export default function InterviewDashboard() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);
  const [filter, setFilter] = useState("All");

  const filters = ["All", "Intermediate", "Advanced", "Expert"];
  const filtered = filter === "All" ? roles : roles.filter((r) => r.difficulty === filter);

  const handleBegin = (role) => {
    navigate(`/interview/${role.id}`, { state: { role } });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #080a0f; color: #e2e8f0; min-height: 100vh; overflow-x: hidden; }
        .grid-bg { position: fixed; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px); background-size: 60px 60px; pointer-events: none; z-index: 0; }
        .content { position: relative; z-index: 1; }
        .filter-btn { padding: 8px 18px; border-radius: 8px; font-family: 'Space Mono', monospace; font-size: 11px; letter-spacing: 0.06em; cursor: pointer; transition: all 0.2s ease; border: 1px solid rgba(255,255,255,0.1); }
        .filter-btn.active { background: rgba(0,212,255,0.15); border-color: rgba(0,212,255,0.4); color: #00D4FF; }
        .filter-btn:not(.active) { background: transparent; color: #64748b; }
      `}</style>

      <div className="grid-bg" />

      <div className="content" style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px 80px" }}>
        {/* Updated Header for Dashboard */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "28px 0", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: "72px" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "linear-gradient(135deg, #00D4FF, #0099BB)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>◉</div>
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "13px", fontWeight: 700, color: "#e2e8f0" }}>INTERVIEWAI</span>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
             <span style={{ fontFamily: 'Space Mono', fontSize: '12px', color: '#64748b' }}>WELCOME, USER</span>
             <button onClick={() => navigate('/')} style={{ background: 'rgba(255,107,107,0.1)', color: '#FF6B6B', border: '1px solid rgba(255,107,107,0.2)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontFamily: 'Space Mono' }}>LOGOUT</button>
          </div>
        </motion.header>

        {/* Dashboard Title */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: "48px" }}>
          <h1 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "32px", fontWeight: 700, color: "#fff" }}>
            Interview Dashboard
          </h1>
          <p style={{ color: "#64748b", marginTop: "8px" }}>
            Select your target role to begin a simulated session.
          </p>
        </motion.div>

        {/* Filter bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
          <div style={{ display: "flex", gap: "8px" }}>
            {filters.map((f) => (
              <button key={f} className={`filter-btn ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f.toUpperCase()}</button>
            ))}
          </div>
        </div>

        {/* Role Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
          {filtered.map((role, i) => (
            <RoleCard key={role.id} role={role} index={i} onSelect={setSelectedRole} />
          ))}
        </div>
      </div>

      <ModalOverlay
        role={selectedRole}
        onClose={() => setSelectedRole(null)}
        onBegin={handleBegin}
      />
    </>
  );
}
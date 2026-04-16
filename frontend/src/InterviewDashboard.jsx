import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

// ============================================================
// DATA LAYER — (Unchanged)
// ============================================================

const DUMMY_USER = {
  id: "usr_001",
  firstName: "Anil",
  lastName: "Kumar",
  email: "anil.kumar@example.com",
  role: "Software Engineer",
  avatarUrl: null,
  avatarColor: "#00D4FF",
  joinedAt: "2024-08-01",
};

const DUMMY_STATS = {
  sessionsDone: 12,
  avgScore: 84,
  bestScore: 96,
  streak: 5,
  totalHours: 8.4,
  topRole: "Full Stack",
  improvement: "+12%",
};

const DUMMY_HISTORY = [
  { id: "h1", role: "Full Stack Developer", date: "2025-04-08", score: 91, duration: "38 min", difficulty: "Advanced", tags: ["React", "Node.js", "SQL"], color: "#00D4FF" },
  { id: "h2", role: "Frontend Engineer", date: "2025-04-05", score: 87, duration: "29 min", difficulty: "Intermediate", tags: ["CSS", "React", "Performance"], color: "#DDA0F5" },
  { id: "h3", role: "Backend Engineer", date: "2025-04-02", score: 78, duration: "31 min", difficulty: "Intermediate", tags: ["APIs", "DBs", "Caching"], color: "#FFE66D" },
  { id: "h4", role: "DevOps Engineer", date: "2025-03-29", score: 83, duration: "42 min", difficulty: "Advanced", tags: ["Docker", "K8s", "CI/CD"], color: "#4ECDC4" },
  { id: "h5", role: "AI/LLM Engineer", date: "2025-03-25", score: 96, duration: "45 min", difficulty: "Expert", tags: ["LangChain", "RAG", "Evals"], color: "#C7CEEA" },
  { id: "h6", role: "Data Scientist", date: "2025-03-20", score: 74, duration: "33 min", difficulty: "Expert", tags: ["Python", "ML", "Stats"], color: "#FF6B6B" },
];

const DUMMY_ANALYTICS = {
  scoreOverTime: [
    { label: "Mar 20", score: 74 },
    { label: "Mar 25", score: 96 },
    { label: "Mar 29", score: 83 },
    { label: "Apr 02", score: 78 },
    { label: "Apr 05", score: 87 },
    { label: "Apr 08", score: 91 },
  ],
  byDifficulty: [
    { label: "Intermediate", count: 2, avg: 82.5, color: "#4ECDC4" },
    { label: "Advanced", count: 2, avg: 87, color: "#FF8B8B" },
    { label: "Expert", count: 2, avg: 85, color: "#DDA0F5" },
  ],
  skillScores: [
    { skill: "Technical Accuracy", score: 88 },
    { skill: "Communication", score: 79 },
    { skill: "Problem Solving", score: 91 },
    { skill: "Depth of Knowledge", score: 83 },
  ],
};

const ROLES = [
  { id: 1,  title: "Full Stack Developer", icon: "⬡", questions: 6, difficulty: "Advanced", tags: ["React", "Node.js", "SQL"], color: "#00D4FF", accent: "#0099BB" },
  { id: 2,  title: "Data Scientist", icon: "◈", questions: 6, difficulty: "Expert", tags: ["Python", "ML", "Stats"], color: "#FF6B6B", accent: "#CC4444" },
  { id: 3,  title: "DevOps Engineer", icon: "⬢", questions: 6, difficulty: "Advanced", tags: ["Docker", "K8s", "CI/CD"], color: "#4ECDC4", accent: "#2EAD9F" },
  { id: 4,  title: "Backend Engineer", icon: "◆", questions: 6, difficulty: "Intermediate", tags: ["APIs", "DBs", "Caching"], color: "#FFE66D", accent: "#CCB830" },
  { id: 5,  title: "Machine Learning Engineer", icon: "◉", questions: 6, difficulty: "Expert", tags: ["PyTorch", "MLOps", "NLP"], color: "#A8E6CF", accent: "#5CB88A" },
  { id: 6,  title: "Frontend Engineer", icon: "◇", questions: 6, difficulty: "Intermediate", tags: ["CSS", "React", "Performance"], color: "#DDA0F5", accent: "#9B4FC8" },
  { id: 7,  title: "Cloud Architect", icon: "⬟", questions: 6, difficulty: "Expert", tags: ["AWS", "Azure", "GCP"], color: "#FFB347", accent: "#CC7A10" },
  { id: 8,  title: "Security Engineer", icon: "◈", questions: 6, difficulty: "Advanced", tags: ["Pentest", "OWASP", "Auth"], color: "#FF8B94", accent: "#CC3344" },
  { id: 9,  title: "Product Manager", icon: "⬡", questions: 6, difficulty: "Intermediate", tags: ["Strategy", "Metrics", "UX"], color: "#B5EAD7", accent: "#4AAD88" },
  { id: 10, title: "AI/LLM Engineer", icon: "◉", questions: 6, difficulty: "Expert", tags: ["LangChain", "RAG", "Evals"], color: "#C7CEEA", accent: "#5A6BB5" },
  { id: 11, title: "Electrical Engineer", icon: "⚡", questions: 6, difficulty: "Intermediate", tags: ["Circuits", "Power", "Control"], color: "#F7DC6F", accent: "#D4AC0D" },
  { id: 12, title: "Electronics & Communication Eng.", icon: "📡", questions: 6, difficulty: "Intermediate", tags: ["RF", "OFDM", "Signals"], color: "#82E0AA", accent: "#1E8449" },
  { id: 13, title: "Embedded Systems Engineer", icon: "◈", questions: 6, difficulty: "Advanced", tags: ["RTOS", "C", "IoT"], color: "#85C1E9", accent: "#1A5276" },
  { id: 14, title: "VLSI Design Engineer", icon: "◆", questions: 6, difficulty: "Expert", tags: ["RTL", "STA", "ASIC"], color: "#F1948A", accent: "#922B21" },
  { id: 15, title: "HR Manager", icon: "⬡", questions: 6, difficulty: "Intermediate", tags: ["People", "Policy", "Culture"], color: "#C39BD3", accent: "#76448A" },
  { id: 16, title: "Business Analyst", icon: "◇", questions: 6, difficulty: "Intermediate", tags: ["Requirements", "BPMN", "KPIs"], color: "#76D7C4", accent: "#148F77" },
  { id: 17, title: "Sales & Business Development", icon: "⬟", questions: 6, difficulty: "Intermediate", tags: ["B2B", "CRM", "GTM"], color: "#F0B27A", accent: "#CA6F1E" },
  { id: 18, title: "Content & Marketing Manager", icon: "◉", questions: 6, difficulty: "Intermediate", tags: ["SEO", "Campaigns", "Analytics"], color: "#F8C8C8", accent: "#C0392B" },
  { id: 19, title: "HR Behavioural Round", icon: "⬡", questions: 6, difficulty: "Intermediate", tags: ["Soft Skills", "Culture", "STAR"], color: "#AED6F1", accent: "#1A5276" },
  { id: 20, title: "Operations Manager", icon: "◆", questions: 6, difficulty: "Intermediate", tags: ["Lean", "KPIs", "Vendors"], color: "#A9DFBF", accent: "#1E8449" },
];

const DIFFICULTY_BADGE = {
  Intermediate: { bg: "rgba(78,205,196,0.15)", text: "#4ECDC4", border: "rgba(78,205,196,0.3)" },
  Advanced: { bg: "rgba(255,107,107,0.15)", text: "#FF8B8B", border: "rgba(255,107,107,0.3)" },
  Expert: { bg: "rgba(221,160,245,0.15)", text: "#DDA0F5", border: "rgba(221,160,245,0.3)" },
};

// ============================================================
// UTILITY COMPONENTS
// ============================================================

function Avatar({ user, size = 36 }) {
  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase();
  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={`${user.firstName} ${user.lastName}`}
        style={{ width: `${size}px`, height: `${size}px`, borderRadius: "50%", objectFit: "cover", border: `1.5px solid ${user.avatarColor}55`, flexShrink: 0 }}
      />
    );
  }
  return (
    <div style={{ width: `${size}px`, height: `${size}px`, borderRadius: "50%", background: `${user.avatarColor}22`, border: `1.5px solid ${user.avatarColor}44`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: `${Math.round(size * 0.36)}px`, color: user.avatarColor, flexShrink: 0, letterSpacing: "0.02em" }}>
      {initials}
    </div>
  );
}

function ScoreBadge({ score }) {
  const color = score >= 90 ? "#4ECDC4" : score >= 75 ? "#00D4FF" : "#FFE66D";
  return (
    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "13px", fontWeight: 700, color, padding: "3px 10px", borderRadius: "6px", background: `${color}18`, border: `1px solid ${color}33` }}>
      {score}%
    </span>
  );
}

// ============================================================
// PROFILE SETTINGS MODAL
// ============================================================

function ProfileSettingsModal({ user, onClose, onSave, theme }) {
  const [tab, setTab] = useState("profile");
  const [form, setForm] = useState({ firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role, currentPassword: "", newPassword: "", confirmPassword: "" });
  const [avatarPreview, setAvatarPreview] = useState(user.avatarUrl);
  const [pwError, setPwError] = useState("");
  const [saved, setSaved] = useState(false);
  const fileRef = useRef();

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (tab === "password") {
      if (!form.newPassword || form.newPassword !== form.confirmPassword) { setPwError("Passwords do not match."); return; }
      if (form.newPassword.length < 8) { setPwError("Password must be at least 8 characters."); return; }
      setPwError("");
    }
    onSave({ ...user, firstName: form.firstName, lastName: form.lastName, email: form.email, role: form.role, avatarUrl: avatarPreview });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs = ["profile", "avatar", "password"];

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
        <motion.div initial={{ scale: 0.92, opacity: 0, y: 16 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.92, opacity: 0 }} transition={{ type: "spring", stiffness: 280, damping: 26 }} onClick={(e) => e.stopPropagation()} style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "20px", padding: "0", maxWidth: "520px", width: "100%", overflow: "hidden" }}>
          <div style={{ padding: "24px 28px 0", borderBottom: `1px solid ${theme.border}`, marginBottom: "0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "18px", fontWeight: 700, color: theme.textMain, margin: 0 }}>Profile Settings</h2>
              <button onClick={onClose} style={{ background: theme.inputBg, border: `1px solid ${theme.border}`, borderRadius: "8px", width: "32px", height: "32px", cursor: "pointer", color: theme.textMuted, fontSize: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
            </div>
            <div style={{ display: "flex", gap: "4px" }}>
              {tabs.map((t) => (
                <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 16px", borderRadius: "8px 8px 0 0", border: "none", cursor: "pointer", fontFamily: "'Space Mono', monospace", fontSize: "11px", letterSpacing: "0.06em", background: tab === t ? "rgba(0,212,255,0.12)" : "transparent", color: tab === t ? "#00D4FF" : theme.textMuted, borderBottom: tab === t ? "2px solid #00D4FF" : "2px solid transparent", transition: "all 0.2s" }}>{t.toUpperCase()}</button>
              ))}
            </div>
          </div>
          <div style={{ padding: "28px" }}>
            {tab === "profile" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  {[["firstName", "First Name"], ["lastName", "Last Name"]].map(([key, label]) => (
                    <div key={key}>
                      <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim, letterSpacing: "0.08em", display: "block", marginBottom: "6px" }}>{label.toUpperCase()}</label>
                      <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} style={{ width: "100%", padding: "10px 14px", borderRadius: "10px", border: `1px solid ${theme.border}`, background: theme.inputBg, color: theme.textMain, fontFamily: "'DM Sans', sans-serif", fontSize: "14px", outline: "none", boxSizing: "border-box" }} />
                    </div>
                  ))}
                </div>
                {[["email", "Email Address"], ["role", "Job Role"]].map(([key, label]) => (
                  <div key={key}>
                    <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim, letterSpacing: "0.08em", display: "block", marginBottom: "6px" }}>{label.toUpperCase()}</label>
                    <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} style={{ width: "100%", padding: "10px 14px", borderRadius: "10px", border: `1px solid ${theme.border}`, background: theme.inputBg, color: theme.textMain, fontFamily: "'DM Sans', sans-serif", fontSize: "14px", outline: "none", boxSizing: "border-box" }} />
                  </div>
                ))}
              </div>
            )}
            {tab === "avatar" && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "24px" }}>
                <div style={{ position: "relative" }}>
                  {avatarPreview ? <img src={avatarPreview} alt="avatar" style={{ width: "96px", height: "96px", borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(0,212,255,0.4)" }} /> : <div style={{ width: "96px", height: "96px", borderRadius: "50%", background: `${user.avatarColor}22`, border: `2px solid ${user.avatarColor}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "32px", fontWeight: 700, color: user.avatarColor, fontFamily: "'DM Sans', sans-serif" }}>{user.firstName?.[0]}{user.lastName?.[0]}</div>}
                  <button onClick={() => fileRef.current?.click()} style={{ position: "absolute", bottom: 0, right: 0, width: "28px", height: "28px", borderRadius: "50%", background: "#00D4FF", border: `2px solid ${theme.surface}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px" }}>✎</button>
                </div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: "none" }} />
                <div style={{ textAlign: "center" }}>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: theme.textMuted, marginBottom: "12px" }}>Upload a photo from your device</p>
                  <button onClick={() => fileRef.current?.click()} style={{ padding: "10px 24px", borderRadius: "10px", border: "1px solid rgba(0,212,255,0.3)", background: "rgba(0,212,255,0.1)", color: "#00D4FF", fontFamily: "'Space Mono', monospace", fontSize: "11px", letterSpacing: "0.06em", cursor: "pointer" }}>CHOOSE FILE</button>
                </div>
              </div>
            )}
            {tab === "password" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {[["currentPassword", "Current Password"], ["newPassword", "New Password"], ["confirmPassword", "Confirm New Password"]].map(([key, label]) => (
                  <div key={key}>
                    <label style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim, letterSpacing: "0.08em", display: "block", marginBottom: "6px" }}>{label.toUpperCase()}</label>
                    <input type="password" value={form[key]} onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setPwError(""); }} style={{ width: "100%", padding: "10px 14px", borderRadius: "10px", border: `1px solid ${pwError ? "rgba(255,107,107,0.4)" : theme.border}`, background: theme.inputBg, color: theme.textMain, fontFamily: "'DM Sans', sans-serif", fontSize: "14px", outline: "none", boxSizing: "border-box" }} />
                  </div>
                ))}
                {pwError && <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#FF6B6B", margin: 0 }}>{pwError}</p>}
              </div>
            )}
            <div style={{ display: "flex", gap: "10px", marginTop: "24px" }}>
              <button onClick={onClose} style={{ flex: 1, padding: "11px", borderRadius: "10px", border: `1px solid ${theme.border}`, background: "transparent", color: theme.textMuted, fontFamily: "'Space Mono', monospace", fontSize: "11px", cursor: "pointer", letterSpacing: "0.05em" }}>CANCEL</button>
              <button onClick={handleSave} style={{ flex: 2, padding: "11px", borderRadius: "10px", border: "none", background: saved ? "rgba(78,205,196,0.2)" : "linear-gradient(135deg, #00D4FF, #0099BB)", color: saved ? "#4ECDC4" : "#000", fontFamily: "'Space Mono', monospace", fontSize: "11px", cursor: "pointer", fontWeight: 700, letterSpacing: "0.05em", transition: "all 0.2s" }}>{saved ? "✓ SAVED" : "SAVE CHANGES"}</button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ============================================================
// NAVBAR
// ============================================================

function Navbar({ user, activeTab, setActiveTab, onLogout, onOpenSettings, isDarkMode, toggleTheme, theme }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  return (
    <motion.header initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 32px", height: "64px", borderBottom: `1px solid ${theme.border}`, background: theme.navBg, backdropFilter: "blur(16px)", position: "sticky", top: 0, zIndex: 50 }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div style={{ width: "34px", height: "34px", borderRadius: "9px", background: "linear-gradient(135deg, #00D4FF 0%, #0070A8 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", boxShadow: "0 0 0 1px rgba(0,212,255,0.2)" }}>◉</div>
        <div><span style={{ fontFamily: "'Space Mono', monospace", fontSize: "13px", fontWeight: 700, color: theme.textMain, letterSpacing: "0.1em" }}>INTERVIEWAI</span><span style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: theme.textDim, letterSpacing: "0.12em", display: "block" }}>PLATFORM</span></div>
      </div>
      <nav style={{ display: "flex", gap: "2px", alignItems: "center" }}>
        {["Dashboard", "History", "Analytics"].map((item) => (
          <button key={item} onClick={() => setActiveTab(item)} style={{ padding: "7px 18px", borderRadius: "8px", border: "1px solid transparent", cursor: "pointer", fontFamily: "'Space Mono', monospace", fontSize: "11px", letterSpacing: "0.06em", transition: "all 0.2s", background: activeTab === item ? "rgba(0,212,255,0.1)" : "transparent", borderColor: activeTab === item ? "rgba(0,212,255,0.25)" : "transparent", color: activeTab === item ? "#00D4FF" : theme.textMuted }}>{item.toUpperCase()}</button>
        ))}
        <button onClick={() => navigate("/coding")} style={{ padding: "7px 18px", borderRadius: "8px", cursor: "pointer", fontFamily: "'Space Mono', monospace", fontSize: "11px", letterSpacing: "0.06em", transition: "all 0.2s", background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.3)", color: "#a5b4fc", marginLeft: "8px" }}>⌨ CODING</button>
      </nav>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", position: "relative" }}>
        <button onClick={toggleTheme} style={{ background: theme.inputBg, border: `1px solid ${theme.border}`, color: theme.textMain, width: "32px", height: "32px", borderRadius: "8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "0.3s" }}>{isDarkMode ? "☀️" : "🌙"}</button>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "5px 12px", borderRadius: "20px", background: "rgba(78,205,196,0.07)", border: "1px solid rgba(78,205,196,0.18)" }}><div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#4ECDC4" }} /><span style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#4ECDC4", letterSpacing: "0.06em" }}>ONLINE</span></div>
        <button onClick={() => setProfileOpen(!profileOpen)} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "5px 10px 5px 5px", borderRadius: "10px", background: profileOpen ? theme.inputBg : "transparent", border: `1px solid ${profileOpen ? "rgba(0,212,255,0.3)" : theme.border}`, cursor: "pointer", transition: "all 0.2s" }}><Avatar user={user} size={30} /><div style={{ textAlign: "left" }}><p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: theme.textMain, lineHeight: 1.2, margin: 0 }}>{user.firstName} {user.lastName}</p><p style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: theme.textDim, lineHeight: 1.2, margin: 0, letterSpacing: "0.04em" }}>{user.role.toUpperCase()}</p></div><span style={{ color: theme.textDim, fontSize: "9px", marginLeft: "2px" }}>{profileOpen ? "▲" : "▼"}</span></button>
        <AnimatePresence>{profileOpen && (<motion.div initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }} transition={{ duration: 0.15 }} style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, width: "220px", background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "14px", padding: "8px", boxShadow: "0 24px 48px rgba(0,0,0,0.6)", zIndex: 300 }}><div style={{ padding: "12px 14px 14px", borderBottom: `1px solid ${theme.border}`, marginBottom: "6px" }}><div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Avatar user={user} size={36} /><div><p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 600, color: theme.textMain, margin: 0 }}>{user.firstName} {user.lastName}</p><p style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim, margin: "2px 0 0" }}>{user.email}</p></div></div></div>{[["Profile Settings", () => { setProfileOpen(false); onOpenSettings(); }], ["History", () => { setActiveTab("History"); setProfileOpen(false); }], ["Analytics", () => { setActiveTab("Analytics"); setProfileOpen(false); }]].map(([label, action]) => (<button key={label} onClick={action} style={{ display: "block", width: "100%", textAlign: "left", padding: "9px 14px", borderRadius: "8px", background: "transparent", border: "none", color: theme.textMuted, fontFamily: "'DM Sans', sans-serif", fontSize: "13px", cursor: "pointer", transition: "all 0.15s" }}>{label}</button>))}<div style={{ borderTop: `1px solid ${theme.border}`, marginTop: "6px", paddingTop: "6px" }}><button onClick={onLogout} style={{ display: "block", width: "100%", textAlign: "left", padding: "9px 14px", borderRadius: "8px", background: "transparent", border: "none", color: "#FF6B6B", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", cursor: "pointer", transition: "background 0.15s" }}>Sign out</button></div></motion.div>)}</AnimatePresence>
      </div>
    </motion.header>
  );
}

// ============================================================
// ROLE CARD
// ============================================================

function RoleCard({ role, index, onSelect, theme }) {
  const [hovered, setHovered] = useState(false);
  const badge = DIFFICULTY_BADGE[role.difficulty];
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }} onHoverStart={() => setHovered(true)} onHoverEnd={() => setHovered(false)} onClick={() => onSelect(role)} style={{ position: "relative", cursor: "pointer", borderRadius: "16px", background: hovered ? theme.inputBg : theme.cardBg, border: `1px solid ${hovered ? role.color + "55" : theme.border}`, padding: "28px 24px", transition: "border-color 0.3s, background 0.3s", overflow: "hidden" }}>
      <motion.div animate={{ opacity: hovered ? 1 : 0 }} transition={{ duration: 0.3 }} style={{ position: "absolute", top: "-40px", left: "-40px", width: "180px", height: "180px", borderRadius: "50%", background: `radial-gradient(circle, ${role.color}1A 0%, transparent 70%)`, pointerEvents: "none" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}><motion.div animate={{ scale: hovered ? 1.15 : 1, rotate: hovered ? 12 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} style={{ fontSize: "28px", color: role.color, lineHeight: 1 }}>{role.icon}</motion.div><span style={{ fontSize: "10px", fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em", padding: "4px 10px", borderRadius: "20px", background: badge.bg, color: badge.text, border: `1px solid ${badge.border}`, textTransform: "uppercase" }}>{role.difficulty}</span></div>
      <h3 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "17px", fontWeight: 600, color: hovered ? theme.textMain : theme.textMain, marginBottom: "6px", transition: "color 0.2s", lineHeight: 1.3 }}>{role.title}</h3>
      <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: role.color, marginBottom: "18px", opacity: 0.8 }}>{role.questions} interview stages</p>
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "20px" }}>{role.tags.map((tag) => (<span key={tag} style={{ fontSize: "10px", fontFamily: "'Space Mono', monospace", padding: "3px 8px", borderRadius: "4px", background: theme.inputBg, color: theme.textMuted, border: `1px solid ${theme.border}` }}>{tag}</span>))}</div>
      <motion.div animate={{ x: hovered ? 4 : 0 }} transition={{ duration: 0.2 }} style={{ display: "flex", alignItems: "center", gap: "8px", fontFamily: "'Space Mono', monospace", fontSize: "11px", color: role.color, letterSpacing: "0.05em" }}><span>START INTERVIEW</span><span>→</span></motion.div>
    </motion.div>
  );
}

// ============================================================
// INTERVIEW MODAL
// ============================================================

function InterviewModal({ role, onClose, onBegin, theme }) {
  if (!role) return null;
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
        <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 25 }} onClick={(e) => e.stopPropagation()} style={{ background: theme.surface, border: `1px solid ${role.color}44`, borderRadius: "20px", padding: "40px", maxWidth: "480px", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}><span style={{ fontSize: "36px", color: role.color }}>{role.icon}</span><div><h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "22px", fontWeight: 700, color: theme.textMain }}>{role.title}</h2><p style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: role.color, marginTop: "4px" }}>{role.questions} questions · {role.difficulty}</p></div></div>
          <p style={{ color: theme.textMuted, fontSize: "14px", lineHeight: 1.7, marginBottom: "28px", fontFamily: "'DM Sans', sans-serif" }}>You're about to enter an AI-powered mock interview for <strong style={{ color: theme.textMain }}>{role.title}</strong>. Answer each question via voice recording. Our AI will evaluate your responses in real-time.</p>
          <div style={{ background: theme.inputBg, border: `1px solid ${theme.border}`, borderRadius: "12px", padding: "16px 20px", marginBottom: "28px" }}>
            <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim, marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Evaluation Criteria</p>
            {["Technical Accuracy", "Communication Clarity", "Depth of Knowledge", "Problem-Solving"].map((item) => (<div key={item} style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "7px" }}><div style={{ width: "5px", height: "5px", borderRadius: "50%", background: role.color, flexShrink: 0 }} /><span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: theme.textMain }}>{item}</span></div>))}
          </div>
          <div style={{ display: "flex", gap: "12px" }}><button onClick={onClose} style={{ flex: 1, padding: "12px", borderRadius: "10px", border: `1px solid ${theme.border}`, background: "transparent", color: theme.textMuted, fontFamily: "'Space Mono', monospace", fontSize: "11px", cursor: "pointer", letterSpacing: "0.05em" }}>CANCEL</button><button onClick={() => onBegin(role)} style={{ flex: 2, padding: "12px", borderRadius: "10px", border: "none", background: `linear-gradient(135deg, ${role.color}, ${role.accent})`, color: "#000", fontFamily: "'Space Mono', monospace", fontSize: "11px", cursor: "pointer", fontWeight: 700, letterSpacing: "0.05em" }}>BEGIN INTERVIEW →</button></div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ============================================================
// DASHBOARD TAB
// ============================================================

function DashboardTab({ user, stats, onSelectRole, theme }) {
  const [filter, setFilter] = useState("All");
  const [selectedRole, setSelectedRole] = useState(null);
  const navigate = useNavigate();
  const filters = ["All", "Intermediate", "Advanced", "Expert"];
  const filtered = filter === "All" ? ROLES : ROLES.filter((r) => r.difficulty === filter);

  const statCards = [
    { label: "Sessions Done", value: stats.sessionsDone, suffix: "", color: "#00D4FF", sub: `${stats.totalHours}h total practice` },
    { label: "Avg. Score", value: `${stats.avgScore}%`, suffix: "", color: "#4ECDC4", sub: `Best: ${stats.bestScore}%` },
    { label: "Current Streak", value: `${stats.streak}d`, suffix: "", color: "#FFB347", sub: "Keep it going!" },
    { label: "Top Role", value: stats.topRole, suffix: "", color: "#DDA0F5", sub: stats.improvement + " improvement" },
  ];

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: "40px", marginTop: "52px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "18px", marginBottom: "10px" }}>
          <Avatar user={user} size={56} />
          <div>
            <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim, letterSpacing: "0.12em", marginBottom: "4px" }}>WELCOME BACK</p>
            <h1 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "30px", fontWeight: 700, color: theme.textMain, lineHeight: 1.1 }}>Hey, {user.firstName}! <span style={{ color: "#00D4FF" }}>👋</span></h1>
          </div>
        </div>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "15px", color: theme.textMuted, marginLeft: "74px" }}>Ready to level up? Pick a role and start your mock interview.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginTop: "32px" }}>
          {statCards.map(({ label, value, color, sub }) => (
            <div key={label} style={{ padding: "18px 20px", borderRadius: "14px", background: theme.cardBg, border: `1px solid ${theme.border}`, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: `linear-gradient(90deg, ${color}88, transparent)`, borderRadius: "14px 14px 0 0" }} />
              <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: theme.textDim, letterSpacing: "0.1em", marginBottom: "10px", textTransform: "uppercase" }}>{label}</p>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "26px", fontWeight: 700, color, lineHeight: 1, marginBottom: "6px" }}>{value}</p>
              <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: theme.textMuted, letterSpacing: "0.04em" }}>{sub}</p>
            </div>
          ))}
        </div>
      </motion.div>
      <div style={{ height: "1px", background: theme.border, marginBottom: "28px" }} />
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
        {filters.map((f) => (<button key={f} onClick={() => setFilter(f)} style={{ padding: "7px 16px", borderRadius: "8px", fontFamily: "'Space Mono', monospace", fontSize: "10px", letterSpacing: "0.06em", cursor: "pointer", transition: "all 0.2s", border: filter === f ? "1px solid rgba(0,212,255,0.35)" : `1px solid ${theme.border}`, background: filter === f ? "rgba(0,212,255,0.12)" : "transparent", color: filter === f ? "#00D4FF" : theme.textMuted }}>{f.toUpperCase()}</button>))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "14px" }}>
        {filtered.map((role, i) => <RoleCard key={role.id} role={role} index={i} onSelect={setSelectedRole} theme={theme} />)}
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ marginTop: "48px", padding: "28px 32px", borderRadius: "16px", background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.2)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "#6366f1", letterSpacing: "0.1em", marginBottom: "6px" }}>NEW — CODING PRACTICE</p>
          <h3 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "20px", fontWeight: 700, color: theme.textMain, margin: "0 0 4px" }}>Sharpen your coding skills</h3>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: theme.textMuted, margin: 0 }}>Practice Data Structures, Algorithms and real interview problems in Python and Java.</p>
        </div>
        <button onClick={() => navigate("/coding")} style={{ padding: "12px 28px", borderRadius: "10px", border: "none", cursor: "pointer", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", fontFamily: "'Space Mono', monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", whiteSpace: "nowrap", flexShrink: 0 }}>OPEN CODING PORTAL →</button>
      </motion.div>

      <InterviewModal role={selectedRole} onClose={() => setSelectedRole(null)} onBegin={(role) => { navigate(`/interview/${role.id}`, { state: { role } }); }} theme={theme} />
    </>
  );
}

// ============================================================
// HISTORY TAB
// ============================================================

function HistoryTab({ theme }) {
  const [search, setSearch] = useState("");
  const filtered = DUMMY_HISTORY.filter(h => h.role.toLowerCase().includes(search.toLowerCase()));
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: "48px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div><h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "22px", fontWeight: 700, color: theme.textMain, margin: 0 }}>Interview History</h2><p style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim, letterSpacing: "0.08em", marginTop: "4px" }}>{DUMMY_HISTORY.length} SESSIONS RECORDED</p></div>
        <input placeholder="Search roles..." value={search} onChange={e => setSearch(e.target.value)} style={{ padding: "9px 16px", borderRadius: "10px", border: `1px solid ${theme.border}`, background: theme.inputBg, color: theme.textMain, fontFamily: "'DM Sans', sans-serif", fontSize: "13px", outline: "none", width: "200px" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {filtered.map((session, i) => (
          <motion.div key={session.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} style={{ display: "grid", gridTemplateColumns: "auto 1fr auto auto auto", alignItems: "center", gap: "20px", padding: "18px 22px", borderRadius: "14px", background: theme.cardBg, border: `1px solid ${theme.border}`, transition: "all 0.2s", cursor: "pointer" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: `${session.color}18`, border: `1px solid ${session.color}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", color: session.color }}>◎</div>
            <div><p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "15px", fontWeight: 600, color: theme.textMain, margin: 0 }}>{session.role}</p><div style={{ display: "flex", gap: "12px", marginTop: "4px", alignItems: "center" }}><span style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim }}>{new Date(session.date).toLocaleDateString()}</span><span style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim }}>{session.duration}</span></div></div>
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", padding: "3px 10px", borderRadius: "20px", background: DIFFICULTY_BADGE[session.difficulty].bg, color: DIFFICULTY_BADGE[session.difficulty].text, border: `1px solid ${DIFFICULTY_BADGE[session.difficulty].border}` }}>{session.difficulty}</span>
            <ScoreBadge score={session.score} /><button style={{ padding: "7px 14px", borderRadius: "8px", border: `1px solid ${theme.border}`, background: "transparent", color: theme.textMuted, fontFamily: "'Space Mono', monospace", fontSize: "10px", cursor: "pointer" }}>VIEW →</button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ============================================================
// ANALYTICS TAB
// ============================================================

function AnalyticsTab({ theme }) {
  const { scoreOverTime, byDifficulty, skillScores } = DUMMY_ANALYTICS;
  const maxScore = 100;
  const chartH = 120;
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: "48px" }}>
      <div style={{ marginBottom: "28px" }}><h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "22px", fontWeight: 700, color: theme.textMain, margin: 0 }}>Analytics</h2><p style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim, letterSpacing: "0.08em", marginTop: "4px" }}>PERFORMANCE OVERVIEW · LAST 6 SESSIONS</p></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
        <div style={{ padding: "24px", borderRadius: "16px", background: theme.cardBg, border: `1px solid ${theme.border}` }}>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim, letterSpacing: "0.1em", marginBottom: "20px" }}>SCORE OVER TIME</p>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: `${chartH}px`, paddingBottom: "24px", position: "relative" }}>
            {[100, 75, 50].map(v => (<div key={v} style={{ position: "absolute", left: 0, right: 0, bottom: `${24 + ((v / maxScore) * (chartH - 24))}px`, borderTop: `1px dashed ${theme.border}` }} />))}
            {scoreOverTime.map((pt, i) => (<div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", position: "relative" }}><span style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: "#00D4FF" }}>{pt.score}</span><div style={{ width: "100%", height: `${(pt.score / maxScore) * (chartH - 24)}px`, borderRadius: "5px 5px 0 0", background: `linear-gradient(180deg, #00D4FF 0%, #0099BB88 100%)` }} /><span style={{ fontFamily: "'Space Mono', monospace", fontSize: "8px", color: theme.textDim }}>{pt.label}</span></div>))}
          </div>
        </div>
        <div style={{ padding: "24px", borderRadius: "16px", background: theme.cardBg, border: `1px solid ${theme.border}` }}>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim, letterSpacing: "0.1em", marginBottom: "20px" }}>BY DIFFICULTY</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>{byDifficulty.map((d) => (<div key={d.label}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}><span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: theme.textMuted }}>{d.label}</span><span style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: d.color }}>{d.avg}% avg</span></div><div style={{ height: "6px", borderRadius: "3px", background: theme.border }}><motion.div initial={{ width: 0 }} animate={{ width: `${d.avg}%` }} style={{ height: "100%", borderRadius: "3px", background: d.color }} /></div></div>))}</div>
        </div>
      </div>
      <div style={{ padding: "24px", borderRadius: "16px", background: theme.cardBg, border: `1px solid ${theme.border}` }}>
        <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: theme.textDim, letterSpacing: "0.1em", marginBottom: "20px" }}>SKILL BREAKDOWN</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "20px" }}>{skillScores.map((s) => (<div key={s.skill}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}><span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: theme.textMain }}>{s.skill}</span><span style={{ fontFamily: "'Space Mono', monospace", fontSize: "12px", fontWeight: 700, color: theme.textMain }}>{s.score}%</span></div><div style={{ height: "8px", borderRadius: "4px", background: theme.border }}><motion.div initial={{ width: 0 }} animate={{ width: `${s.score}%` }} style={{ height: "100%", borderRadius: "4px", background: "#00D4FF" }} /></div></div>))}</div>
      </div>
    </motion.div>
  );
}

// ============================================================
// ROOT — InterviewDashboard
// ============================================================

export default function InterviewDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(DUMMY_USER);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const theme = {
    bg: isDarkMode ? "#080a0f" : "#f8fafc",
    surface: isDarkMode ? "#0d1117" : "#ffffff",
    border: isDarkMode ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)",
    textMain: isDarkMode ? "#e2e8f0" : "#1e293b",
    textMuted: isDarkMode ? "#94a3b8" : "#64748b",
    textDim: isDarkMode ? "#334155" : "#94a3b8",
    cardBg: isDarkMode ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)",
    navBg: isDarkMode ? "rgba(8,10,15,0.9)" : "rgba(248,250,252,0.9)",
    inputBg: isDarkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
    gridOpacity: isDarkMode ? "0.02" : "0.04",
  };

  const handleSaveProfile = useCallback((updated) => { setUser(updated); }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: ${theme.bg}; color: ${theme.textMain}; min-height: 100vh; overflow-x: hidden; transition: background 0.3s ease; }
        .grid-bg { position: fixed; inset: 0; background-image: linear-gradient(rgba(${isDarkMode ? '255,255,255' : '0,0,0'}, ${theme.gridOpacity}) 1px, transparent 1px), linear-gradient(90deg, rgba(${isDarkMode ? '255,255,255' : '0,0,0'}, ${theme.gridOpacity}) 1px, transparent 1px); background-size: 60px 60px; pointer-events: none; z-index: 0; }
        input::placeholder { color: ${theme.textDim}; }
        input:focus { border-color: rgba(0,212,255,0.35) !important; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: ${isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}; border-radius: 4px; }
      `}</style>

      <div className="grid-bg" />
      <div style={{ position: "relative", zIndex: 1 }}>
        <Navbar 
          user={user} 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          onLogout={() => navigate("/")} 
          onOpenSettings={() => setSettingsOpen(true)}
          isDarkMode={isDarkMode}
          toggleTheme={toggleTheme}
          theme={theme}
        />
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 32px 80px" }}>
          {activeTab === "Dashboard" && <DashboardTab user={user} stats={DUMMY_STATS} theme={theme} />}
          {activeTab === "History" && <HistoryTab theme={theme} />}
          {activeTab === "Analytics" && <AnalyticsTab theme={theme} />}
        </div>
      </div>
      {settingsOpen && (<ProfileSettingsModal user={user} onClose={() => setSettingsOpen(false)} onSave={(updated) => { handleSaveProfile(updated); setSettingsOpen(false); }} theme={theme} />)}
    </>
  );
}